/**
 * The scheduled jobs behind "network weather". Written against small interfaces
 * (KV, fetch, env) so they run the same in the Worker and in tests.
 */
import { getChain } from "./chain";
import { getPrice } from "./price";
import { getYields } from "./yields";
import { getRates } from "./rates";
import { getBeacon, lastBeaconError } from "./beacon";
import { alertEmail, emailMarkdown, emailSubject, isoWeek, postText, previousWeek, shouldAlert, summarize, DAY, type BeaconSample, type Report, type Sample } from "./weather";
import { appendBeacon, appendSample, getFlag, readBeacon, readSamples, saveReport, setFlag, type KV } from "./weatherStore";
import { blueskyPost, buttondownEmail, parseEmailMode, parseSocialMode } from "./deliver";
import type { Fetch } from "./types";

export interface WeatherEnv {
  WEATHER: KV;
  BUTTONDOWN_API_KEY?: string;
  EMAIL_MODE?: string; // off | draft | send   (weekly email)
  ALERT_MODE?: string; // off | send           (gas-low alerts)
  SOCIAL_MODE?: string; // off | send          (Bluesky post)
  BLUESKY_HANDLE?: string;
  BLUESKY_APP_PASSWORD?: string;
  SITE_URL?: string;
}

/** Guides rotated through the weekly email, one per week. Keep in sync with src/content/guides. */
export const GUIDE_ROTATION = [
  { href: "/guides/start-here", title: "Start here: what Ethereum actually is" },
  { href: "/guides/hardware-wallet", title: "How to set up a hardware wallet" },
  { href: "/guides/recovery-phrase", title: "Protect your recovery phrase" },
  { href: "/guides/avoid-scams", title: "Spot and avoid crypto scams" },
  { href: "/guides/staking-and-restaking", title: "Staking and restaking, explained" },
  { href: "/guides/choosing-an-exchange", title: "How to choose a crypto exchange" },
  { href: "/guides/crypto-taxes-us", title: "Crypto taxes in the US: the basics" },
  { href: "/guides/gas-fees-explained", title: "Ethereum gas fees, explained" },
  { href: "/guides/layer-2s-explained", title: "Layer 2 networks, explained" },
  { href: "/guides/token-approvals", title: "Token approvals: what you sign, and how to revoke them" },
  { href: "/guides/first-transaction", title: "Sending ETH safely: your first transaction" },
  { href: "/guides/eth-etfs-vs-holding", title: "Spot ETH ETFs vs holding ETH yourself" },
];

export function guideFor(weekId: string, now: Date) {
  // January to mid-April: taxes every other week, when people actually need it.
  const m = now.getUTCMonth(), d = now.getUTCDate();
  const n = Number(weekId.slice(-2));
  if ((m <= 2 || (m === 3 && d <= 15)) && n % 2 === 0) return GUIDE_ROTATION[6];
  return GUIDE_ROTATION[n % GUIDE_ROTATION.length];
}

export interface JobLog { job: string; actions: string[] }

/** Every 15 minutes: record conditions, maybe send a gas-low alert. */
export async function runSample(env: WeatherEnv, fetchFn: Fetch, now = new Date()): Promise<JobLog> {
  const log: JobLog = { job: "sample", actions: [] };
  const t = Math.floor(now.getTime() / 1000);
  // Beacon chain health once an hour: any run in an hour that has no reading yet tries (up to 4 a hour).
  const hourStart = t - (t % 3600);
  if (!(await readBeacon(env.WEATHER, hourStart, t)).length) {
    const b = await getBeacon(fetchFn);
    if (b.status === "ok") {
      const bs: BeaconSample = [t, b.data.finalityLag, +b.data.entryQueueEth.toFixed(1), b.data.entryQueueCount, b.data.churnEthPerEpoch];
      await appendBeacon(env.WEATHER, bs);
      log.actions.push(`beacon: lag ${bs[1]}, queue ${bs[2]} ETH`);
    } else {
      log.actions.push(`beacon unavailable: ${lastBeaconError}`);
      await setFlag(env.WEATHER, "beaconError", `${now.toISOString()} ${lastBeaconError}`);
    }
  }
  const [chain, price] = await Promise.all([getChain(fetchFn), getPrice(fetchFn)]);
  if (chain.status !== "ok") {
    log.actions.push("chain unavailable; skipped");
    return log;
  }
  const s: Sample = [t, +chain.data.baseFeeGwei.toFixed(4), +chain.data.gasUsedRatio.toFixed(3), price.status === "ok" ? price.data.usd : null, chain.data.blobs];
  await appendSample(env.WEATHER, s);
  log.actions.push(`sampled ${s[1]} gwei`);

  if (parseSocialMode(env.ALERT_MODE) !== "send" || !env.BUTTONDOWN_API_KEY) return log;
  const last = await getFlag(env.WEATHER, "lastAlert");
  const history = await readSamples(env.WEATHER, t - 7 * DAY, t);
  if (!shouldAlert(history, t, last ? Number(last) : null)) return log;
  await setFlag(env.WEATHER, "lastAlert", String(t)); // set first, so a retry can't double-send
  const r = await buttondownEmail(env.BUTTONDOWN_API_KEY, alertEmail(s, env.SITE_URL), "send", fetchFn);
  log.actions.push(r.ok ? "gas-low alert sent" : `gas-low alert failed: ${r.status} ${r.detail ?? ""}`);
  return log;
}

/** Build (but don't send) the report for the week that just ended. */
export async function buildWeekly(env: WeatherEnv, fetchFn: Fetch, now = new Date()): Promise<Report | null> {
  const range = previousWeek(now);
  const s0 = range.start.getTime() / 1000, s1 = range.end.getTime() / 1000;
  const [samples, beacon, yields, rates] = await Promise.all([readSamples(env.WEATHER, s0, s1), readBeacon(env.WEATHER, s0, s1), getYields(fetchFn), getRates(fetchFn)]);
  return summarize(samples, range, {
    beacon,
    yields: yields.status === "ok" ? yields.data : null,
    rates: rates.status === "ok" ? rates.data : null,
    guide: guideFor(range.id, now),
    now,
  });
}

/** Monday: save the report and deliver it according to the modes. Safe to re-run. */
export async function runWeekly(env: WeatherEnv, fetchFn: Fetch, now = new Date()): Promise<JobLog> {
  const log: JobLog = { job: "weekly", actions: [] };
  const report = await buildWeekly(env, fetchFn, now);
  if (!report) {
    log.actions.push("not enough samples for a report yet");
    return log;
  }
  await saveReport(env.WEATHER, report);
  log.actions.push(`saved ${report.week}`);
  const site = env.SITE_URL || "https://ethfi.xyz";

  const emailMode = parseEmailMode(env.EMAIL_MODE);
  if (emailMode !== "off" && env.BUTTONDOWN_API_KEY && !(await getFlag(env.WEATHER, `email:${report.week}`))) {
    await setFlag(env.WEATHER, `email:${report.week}`, emailMode);
    const r = await buttondownEmail(env.BUTTONDOWN_API_KEY, { subject: emailSubject(report), body: emailMarkdown(report, site) }, emailMode, fetchFn);
    log.actions.push(r.ok ? `email ${emailMode === "send" ? "sent" : "drafted"}` : `email failed: ${r.status} ${r.detail ?? ""}`);
  }

  if (parseSocialMode(env.SOCIAL_MODE) === "send" && env.BLUESKY_HANDLE && env.BLUESKY_APP_PASSWORD && !(await getFlag(env.WEATHER, `bsky:${report.week}`))) {
    await setFlag(env.WEATHER, `bsky:${report.week}`, "1");
    const r = await blueskyPost(env.BLUESKY_HANDLE, env.BLUESKY_APP_PASSWORD, postText(report, site), fetchFn, now);
    log.actions.push(r.ok ? "bluesky posted" : `bluesky failed: ${r.status} ${r.detail ?? ""}`);
  }
  return log;
}

export { isoWeek };
