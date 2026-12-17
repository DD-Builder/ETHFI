/**
 * "Network weather": a weekly, plain-English summary of Ethereum conditions, built from
 * samples of the base fee, block load and ETH price taken every 15 minutes.
 * Pure functions only; storage and delivery live elsewhere.
 */
import { THRESHOLDS, costUsd } from "./gas";
import { fmtGwei, fmtUsd } from "./format";
import type { YieldRow } from "./yields";
import { summarize as rateRanges, type RateRow } from "./rates";
type Range = { lo: number; hi: number };
const rng = (r: Range | null) => (!r ? "—" : r.hi - r.lo < 0.15 ? `${r.lo.toFixed(1)}%` : `${r.lo.toFixed(1)}–${r.hi.toFixed(1)}%`);
import { queueDays } from "./beacon";

/** [unix seconds, base fee gwei, block load 0..1, ETH price USD or null, blobs in the block (newer samples)] */
export type Sample = [number, number, number, number | null, number?];

/** Hourly beacon chain reading: [unix seconds, finality lag in epochs, entry queue ETH, entry queue deposits, churn ETH/epoch] */
export type BeaconSample = [number, number, number, number, number];

/** Finality more than this many epochs behind the head counts as delayed (2 is normal). */
export const FINALITY_OK_LAG = 3;

export interface Report {
  week: string; // ISO week id, e.g. "2026-W50"
  start: string; // Monday 00:00 UTC (ISO)
  end: string; // next Monday 00:00 UTC (ISO)
  samples: number;
  headline: string;
  levels: { cavu: number; fair: number; marginal: number }; // shares 0..1
  baseFee: { avg: number; min: number; minAt: number; max: number; maxAt: number };
  cheapestHourUtc: number | null;
  priciestHourUtc: number | null;
  avgLoad: number;
  sendUsd: { min: number; max: number } | null;
  price: { start: number; end: number; changePct: number } | null;
  yields: { name: string; symbol: string; apy: number; kind: string }[] | null;
  /** DeFi lending ranges at week's end (percent a year). Missing on older reports. */
  lending?: { stableEarn: Range | null; stableBorrow: Range | null; ethBorrow: Range | null } | null;
  /** Blobs per block (layer-2 data posted to mainnet). Missing on older reports. */
  blobs?: { avg: number; max: number } | null;
  /** Beacon chain health from hourly checks. Missing on older reports. */
  beacon?: {
    checks: number;
    delayed: number;
    worstLag: number;
    queueStartEth: number;
    queueEndEth: number;
    queueDays: number | null;
  } | null;
  /** True for the in-progress "this week so far" summary. */
  partial?: boolean;
  guide: { href: string; title: string } | null;
  generatedAt: string;
}

export const DAY = 86_400;

/** ISO-8601 week id and the Monday (00:00 UTC) that starts it. */
export function isoWeek(d: Date): { id: string; monday: Date } {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = t.getUTCDay() || 7; // Mon=1..Sun=7
  const monday = new Date(t.getTime() - (dow - 1) * DAY * 1000);
  const thursday = new Date(t.getTime() + (4 - dow) * DAY * 1000);
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((thursday.getTime() - yearStart) / 1000 / DAY + 1) / 7);
  return { id: `${thursday.getUTCFullYear()}-W${String(week).padStart(2, "0")}`, monday };
}

/** The full ISO week that ended most recently before `now`. */
export function previousWeek(now: Date): { id: string; start: Date; end: Date } {
  const { monday } = isoWeek(now);
  const start = new Date(monday.getTime() - 7 * DAY * 1000);
  return { id: isoWeek(start).id, start, end: monday };
}

const levelOf = (g: number) => (g < THRESHOLDS.cavu ? "cavu" : g < THRESHOLDS.fair ? "fair" : "marginal");

function hourly(samples: Sample[]): Map<number, number> {
  const sums = new Map<number, [number, number]>();
  for (const [t, g] of samples) {
    const h = new Date(t * 1000).getUTCHours();
    const s = sums.get(h) ?? [0, 0];
    sums.set(h, [s[0] + g, s[1] + 1]);
  }
  const avg = new Map<number, number>();
  for (const [h, [sum, n]] of sums) if (n >= 3) avg.set(h, sum / n);
  return avg;
}

export function headlineFor(levels: Report["levels"]): string {
  if (levels.cavu >= 0.7) return "Mostly CAVU — a calm week for sending";
  if (levels.marginal >= 0.3) return "Gusty — fees spiked often this week";
  if (levels.cavu + levels.fair >= 0.9) return "Fair — moderate fees most of the week";
  return "Mixed — conditions changed a lot this week";
}

export function summarize(
  all: Sample[],
  range: { id: string; start: Date; end: Date },
  extras: { yields?: YieldRow[] | null; rates?: RateRow[] | null; guide?: { href: string; title: string } | null; now?: Date; beacon?: BeaconSample[]; partial?: boolean } = {},
): Report | null {
  const s0 = range.start.getTime() / 1000, s1 = range.end.getTime() / 1000;
  const samples = all.filter(([t, g, r]) => t >= s0 && t < s1 && Number.isFinite(g) && g >= 0 && Number.isFinite(r)).sort((a, b) => a[0] - b[0]);
  if (samples.length < 12) return null;

  const counts = { cavu: 0, fair: 0, marginal: 0 };
  let sum = 0, load = 0, min = samples[0], max = samples[0];
  for (const x of samples) {
    counts[levelOf(x[1])]++;
    sum += x[1];
    load += x[2];
    if (x[1] < min[1]) min = x;
    if (x[1] > max[1]) max = x;
  }
  const n = samples.length;
  const levels = { cavu: counts.cavu / n, fair: counts.fair / n, marginal: counts.marginal / n };

  const hours = hourly(samples);
  let cheapest: number | null = null, priciest: number | null = null;
  for (const [h, v] of hours) {
    if (cheapest === null || v < hours.get(cheapest)!) cheapest = h;
    if (priciest === null || v > hours.get(priciest)!) priciest = h;
  }

  const priced = samples.filter((x) => typeof x[3] === "number" && x[3]! > 0);
  const price = priced.length >= 2
    ? { start: priced[0][3]!, end: priced.at(-1)![3]!, changePct: ((priced.at(-1)![3]! - priced[0][3]!) / priced[0][3]!) * 100 }
    : null;
  const sendCosts = priced.map((x) => costUsd(21000, x[1], x[3]!));
  const sendUsd = sendCosts.length ? { min: Math.min(...sendCosts), max: Math.max(...sendCosts) } : null;

  const blobbed = samples.filter((x) => typeof x[4] === "number" && x[4]! >= 0).map((x) => x[4]!);
  const blobs = blobbed.length >= 12 ? { avg: blobbed.reduce((a, b) => a + b, 0) / blobbed.length, max: Math.max(...blobbed) } : null;

  const bs = (extras.beacon ?? []).filter(([t, lag, q]) => t >= s0 && t < s1 && Number.isFinite(lag) && Number.isFinite(q)).sort((a, b) => a[0] - b[0]);
  const beacon = bs.length >= 3
    ? {
        checks: bs.length,
        delayed: bs.filter((b) => b[1] > FINALITY_OK_LAG).length,
        worstLag: Math.max(...bs.map((b) => b[1])),
        queueStartEth: bs[0][2],
        queueEndEth: bs.at(-1)![2],
        queueDays: queueDays(bs.at(-1)![2], bs.at(-1)![4]),
      }
    : null;

  return {
    week: range.id,
    start: range.start.toISOString(),
    end: range.end.toISOString(),
    samples: n,
    headline: headlineFor(levels),
    levels,
    baseFee: { avg: sum / n, min: min[1], minAt: min[0], max: max[1], maxAt: max[0] },
    cheapestHourUtc: cheapest,
    priciestHourUtc: priciest,
    avgLoad: load / n,
    sendUsd,
    price,
    yields: extras.yields ? extras.yields.slice(0, 3).map((y) => ({ name: y.name, symbol: y.symbol, apy: y.apy, kind: y.kind })) : null,
    ...(extras.rates?.length ? { lending: (({ stableEarn, stableBorrow, ethBorrow }) => ({ stableEarn, stableBorrow, ethBorrow }))(rateRanges(extras.rates)) } : {}),
    guide: extras.guide ?? null,
    blobs,
    beacon,
    ...(extras.partial ? { partial: true } : {}),
    generatedAt: (extras.now ?? new Date()).toISOString(),
  };
}

// ---------- wording ----------

const eth = (n: number) => Math.round(n).toLocaleString("en-US");
const hh = (h: number) => `${String(h).padStart(2, "0")}:00 UTC`;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const day = (t: number) => new Date(t * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
export const weekLabel = (r: Pick<Report, "start">) =>
  "week of " + new Date(r.start).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The plain-English lines of a report, shared by email, page and post. */
export function lines(r: Report): string[] {
  const out = [
    `Conditions: CAVU (low fees) ${pct(r.levels.cavu)} of the time, fair ${pct(r.levels.fair)}, marginal ${pct(r.levels.marginal)}.`,
    `Base fee averaged ${fmtGwei(r.baseFee.avg)} gwei. Low ${fmtGwei(r.baseFee.min)} (${day(r.baseFee.minAt)}), high ${fmtGwei(r.baseFee.max)} (${day(r.baseFee.maxAt)}).`,
  ];
  if (r.cheapestHourUtc !== null) out.push(`Cheapest time to send: around ${hh(r.cheapestHourUtc)}. Priciest: around ${hh(r.priciestHourUtc!)}.`);
  if (r.sendUsd) out.push(`Sending ETH cost between ${fmtUsd(r.sendUsd.min)} and ${fmtUsd(r.sendUsd.max)}.`);
  out.push(`Blocks were ${pct(r.avgLoad)} full on average.`);
  if (r.price) out.push(`ETH went from ${fmtUsd(r.price.start)} to ${fmtUsd(r.price.end)} (${r.price.changePct >= 0 ? "+" : ""}${r.price.changePct.toFixed(1)}%).`);
  if (r.blobs) out.push(`Layer 2 traffic: blocks carried ${r.blobs.avg.toFixed(1)} blobs on average (busiest block: ${r.blobs.max}).`);
  if (r.beacon) {
    const b = r.beacon;
    out.push(b.delayed === 0
      ? `Finality: normal in all ${b.checks} hourly checks.`
      : `Finality: delayed in ${b.delayed} of ${b.checks} hourly checks (at worst ${b.worstLag} epochs behind).`);
    const days = b.queueDays !== null ? `, roughly ${b.queueDays < 1 ? "under a day" : `${Math.round(b.queueDays)} day${Math.round(b.queueDays) === 1 ? "" : "s"}`} to clear at the protocol's maximum pace` : "";
    out.push(`Staking entry queue: about ${eth(b.queueEndEth)} ETH waiting (${eth(b.queueStartEth)} at the start)${days}.`);
  }
  return out;
}

export function emailSubject(r: Report): string {
  return `Network weather, ${weekLabel(r)}: ${r.headline.split(" — ")[0]}`;
}

/** Markdown body for the weekly email. */
export function emailMarkdown(r: Report, site = "https://ethfi.xyz"): string {
  const parts = [
    `**${r.headline}.**`,
    lines(r).map((l) => `- ${l}`).join("\n"),
  ];
  if (r.yields?.length) {
    parts.push(
      `**Staking, at the end of the week** (rates vary and are never promised):\n` +
        r.yields.map((y) => `- ${y.symbol} (${y.name}, ${y.kind === "restaking" ? "restaking" : "liquid staking"}): ${y.apy.toFixed(2)}%`).join("\n") +
        `\n\nRisks for each, in one sentence: ${site}/yields`,
    );
  }
  if (r.lending) {
    parts.push(
      `**DeFi lending, at the end of the week** (Aave, Spark, Compound and the Sky savings rate; variable, never promised):\n` +
        `- Lend stablecoins: ${rng(r.lending.stableEarn)} · borrow: ${rng(r.lending.stableBorrow)}\n- Borrow ETH: ${rng(r.lending.ethBorrow)}\n\n` +
        `Every market, and how far ETH could fall before a loan is liquidated: ${site}/rates`,
    );
  }
  if (r.guide) parts.push(`**Worth a read this week:** [${r.guide.title}](${site}${r.guide.href})`);
  parts.push(`Live conditions any time: ${site}/gas\n\nFair winds,\nethfi\n\n*Independent; not affiliated with ether.fi or any exchange. Not financial advice.*`);
  return parts.join("\n\n");
}

/** A short social post (fits Bluesky's 300 and X's 280 characters). */
export function postText(r: Report, site = "https://ethfi.xyz"): string {
  const bits = [
    `ethfi network weather, ${weekLabel(r)}: ${r.headline.split(" — ")[0].toLowerCase()}.`,
    `Base fee avg ${fmtGwei(r.baseFee.avg)} gwei (low ${fmtGwei(r.baseFee.min)}).`,
  ];
  if (r.cheapestHourUtc !== null) bits.push(`Cheapest around ${hh(r.cheapestHourUtc)}.`);
  if (r.price) bits.push(`ETH ${r.price.changePct >= 0 ? "+" : ""}${r.price.changePct.toFixed(1)}%.`);
  if (r.beacon) bits.push(`Staking queue ~${eth(r.beacon.queueEndEth)} ETH.`);
  bits.push(`${site.replace(/^https?:\/\//, "")}/weather`);
  let text = bits.join(" ");
  while (text.length > 280 && bits.length > 3) {
    bits.splice(bits.length - 2, 1);
    text = bits.join(" ");
  }
  return text;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** HTML fragment for the /weather page. */
export function reportHtml(r: Report): string {
  const ys = r.yields?.length
    ? `<p class="small" style="margin-top:12px">Staking at week's end: ${r.yields.map((y) => `${esc(y.symbol)} ${y.apy.toFixed(2)}%`).join(" · ")} · <a href="/yields">risks</a></p>`
    : "";
  const lend = r.lending
    ? `<p class="small" style="margin-top:6px">Lending at week's end: stablecoins earn ${rng(r.lending.stableEarn)}, cost ${rng(r.lending.stableBorrow)} to borrow · <a href="/rates">live rates</a></p>`
    : "";
  const g = r.guide ? `<p class="small" style="margin-top:6px">Worth a read: <a href="${esc(r.guide.href)}">${esc(r.guide.title)}</a></p>` : "";
  const bar = (["cavu", "fair", "marginal"] as const)
    .filter((k) => r.levels[k] > 0)
    .map((k) => `<span style="flex:${r.levels[k]};background:var(--${k === "cavu" ? "mint" : k === "fair" ? "amber" : "coral"})"></span>`)
    .join("");
  return `<article class="card panel wx" id="${esc(r.week)}">
<span class="lbl">${r.partial ? "This week so far · updated every 15 minutes" : `${esc(r.week)} · ${esc(weekLabel(r))}`}</span>
<h2 style="font-size:28px;margin:8px 0 12px">${esc(r.headline)}.</h2>
<div class="wxbar" role="img" aria-label="Share of time: CAVU ${pct(r.levels.cavu)}, fair ${pct(r.levels.fair)}, marginal ${pct(r.levels.marginal)}">${bar}</div>
<ul style="margin-top:14px;padding-left:1.2em;display:grid;gap:4px">${lines(r).map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
${ys}${lend}${g}
</article>`;
}

// ---------- gas-low alert ----------

/**
 * Should we send a "gas is low" heads-up? Conservative on purpose:
 * - at most one alert a week;
 * - at least 3 days of history to compare against;
 * - the last two samples are both at or below the 10th percentile of the past 7 days.
 */
export function shouldAlert(history: Sample[], nowSec: number, lastAlertSec: number | null): boolean {
  if (lastAlertSec !== null && nowSec - lastAlertSec < 7 * DAY) return false;
  const week = history.filter(([t]) => t > nowSec - 7 * DAY && t <= nowSec).sort((a, b) => a[0] - b[0]);
  if (week.length < 2 || week.at(-1)![0] - week[0][0] < 3 * DAY) return false;
  const fees = week.map((x) => x[1]).sort((a, b) => a - b);
  const p10 = fees[Math.floor(fees.length * 0.1)];
  const [a, b] = week.slice(-2);
  return a[1] <= p10 && b[1] <= p10;
}

export function alertEmail(s: Sample, site = "https://ethfi.xyz"): { subject: string; body: string } {
  const send = s[3] ? ` Sending ETH costs about ${fmtUsd(costUsd(21000, s[1], s[3]))} right now.` : "";
  return {
    subject: `Gas is low right now: ${fmtGwei(s[1])} gwei`,
    body: `Ethereum's base fee is ${fmtGwei(s[1])} gwei, among the lowest of the past week.${send}\n\nIf you've been waiting to move funds, consolidate, or stake, now is a good window. Fees can rise again within minutes, so check live conditions before you send: ${site}/gas\n\nWe send at most one of these a week.\n\nFair winds,\nethfi\n\n*Not financial advice.*`,
  };
}
