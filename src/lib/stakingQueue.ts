/** The /staking-queue page: latest beacon reading plus a daily history, from the hourly KV samples. */
import { queueDays } from "./beacon";
import { FINALITY_OK_LAG, type BeaconSample } from "./weather";

export const fmtEth = (n: number) => Math.round(n).toLocaleString("en-US");

/** "about 7 days", "about 18 hours", "under an hour". */
export function fmtWait(days: number | null): string {
  if (days === null) return "—";
  const h = days * 24;
  if (h < 1) return "under an hour";
  if (h < 36) return `about ${Math.round(h)} hour${Math.round(h) === 1 ? "" : "s"}`;
  return `about ${days < 10 ? days.toFixed(1) : Math.round(days)} days`;
}

const utc = (sec: number) => new Date(sec * 1000).toISOString().replace("T", " ").slice(0, 16) + " UTC";

/** Values for data-live="q-*" elements, or null if there is no reading in the last 6 hours. */
export function queueValues(samples: BeaconSample[], nowSec: number): Record<string, string> | null {
  const s = samples.at(-1);
  if (!s || nowSec - s[0] > 6 * 3600) return null;
  const [t, lag, qEth, qCount, churn] = s;
  return {
    "q-eth": fmtEth(qEth) + " ETH",
    "q-count": fmtEth(qCount),
    "q-wait": fmtWait(queueDays(qEth, churn)),
    "q-churn": `${fmtEth(churn)} ETH per epoch (about ${fmtEth(churn * 225)} ETH a day)`,
    "q-final": lag <= FINALITY_OK_LAG ? "Finalizing normally" : `Delayed (${lag} epochs behind)`,
    "q-updated": utc(t),
    "q-pct": String(Math.min(100, Math.round(((queueDays(qEth, churn) ?? 0) / 14) * 100))),
  };
}

/** One row per UTC day (that day's last reading), newest first, as table rows. */
export function queueHistoryRows(samples: BeaconSample[], days = 14): string {
  const byDay = new Map<string, BeaconSample>();
  for (const s of samples) byDay.set(new Date(s[0] * 1000).toISOString().slice(0, 10), s);
  const rows = [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, days);
  return rows
    .map(([d, s]) => `<tr><td>${d}</td><td class="num">${fmtEth(s[2])} ETH</td><td class="num">${fmtEth(s[3])}</td><td class="num">${fmtWait(queueDays(s[2], s[4]))}</td></tr>`)
    .join("");
}
