/** Small server-rendered pieces built from the stored 15-minute samples, so pages never open on an empty box. */
import type { BeaconSample, Sample } from "./weather";
import { queueDays } from "./beacon";
import { fmtWait, fmtEth } from "./stakingQueue";

/** SVG path for a line chart of `vals` in a w×h box (2px padding top and bottom). */
export function sparkPath(vals: number[], w = 600, h = 80): string {
  if (vals.length < 2) return "";
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const span = hi - lo || Math.max(hi, 1) * 0.2;
  const base = hi - lo ? lo : lo - span / 2;
  return vals
    .map((v, i) => `${i ? "L" : "M"}${((i / (vals.length - 1)) * w).toFixed(1)},${(h - 4 - ((v - base) / span) * (h - 8)).toFixed(1)}`)
    .join(" ");
}

const g = (n: number) => (n < 1 ? n.toFixed(3) : n < 10 ? n.toFixed(2) : n.toFixed(1));

/** Values for the /gas history chart from the last day of samples, or null if there are too few. */
export function gasHistory(samples: Sample[], nowSec: number): { d: string; series: number[]; label: string; range: string } | null {
  const day = samples.filter(([t, gw]) => t > nowSec - 86_400 && Number.isFinite(gw));
  if (day.length < 3) return null;
  const series = day.map((s) => +s[1].toFixed(4));
  const hours = Math.max(1, Math.round((nowSec - day[0][0]) / 3600));
  const lo = Math.min(...series), hi = Math.max(...series);
  return {
    d: sparkPath(series),
    series,
    label: hours >= 23 ? "Base fee · last 24 hours" : `Base fee · last ${hours} hour${hours === 1 ? "" : "s"}`,
    range: `low ${g(lo)} · high ${g(hi)} gwei`,
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** /weather before the week has enough data for a summary: show progress and the latest reading instead of a blank card. */
export function collectingHtml(samples: Sample[], beacon: BeaconSample[], need = 12): string {
  const n = samples.length, last = samples.at(-1), b = beacon.at(-1);
  const pct = Math.min(100, Math.round((n / need) * 100));
  const latest = last
    ? `<ul class="short"><li>Latest base fee: <b>${g(last[1])} gwei</b>, blocks ${Math.round(last[2] * 100)}% full${last[4] !== undefined ? `, ${last[4]} blobs` : ""}.</li>${
        b ? `<li>Staking entry queue: <b>${fmtEth(b[2])} ETH</b>, ${fmtWait(queueDays(b[2], b[4]))} to clear. <a href="/staking-queue">Details</a></li>` : ""
      }</ul>`
    : "";
  return `<div class="card panel"><span class="lbl">This week · collecting</span>
<h2 style="font-size:26px;margin:8px 0 12px">The first summary is on its way.</h2>
<p style="color:var(--ink2)">A reading is taken every 15 minutes. This week's running summary appears after ${need} readings (about 3 hours).</p>
<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${Math.min(n, need)}" aria-label="Readings collected"><i class="meter-fill" style="width:${pct}%"></i></div>
<p class="src">${Math.min(n, need)} of ${need} readings</p>${latest}</div>`;
}

/** /staking-queue history: a table once there are 3 or more days, else a short note. */
export function queueHistoryHtml(rows: string, dayCount: number, since: string): string {
  if (dayCount < 3)
    return `<p class="small" style="color:var(--ink2)">Day ${dayCount} of 14. Readings started ${esc(since)}; a daily table appears here from day 3.</p>`;
  return `<div class="card tablebox" style="margin-top:14px"><table class="data"><thead><tr><th scope="col">Day (UTC)</th><th scope="col">ETH waiting</th><th scope="col">Deposits</th><th scope="col">Est. wait</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
