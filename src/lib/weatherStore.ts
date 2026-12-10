/** Cloudflare KV storage for weather samples and weekly reports. */
import type { Report, Sample } from "./weather";
import { DAY } from "./weather";

/** The subset of KVNamespace we use (lets tests pass an in-memory map). */
export interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

export const dayKey = (sec: number) => "s:" + new Date(sec * 1000).toISOString().slice(0, 10);

async function getJson<T>(kv: KV, key: string, fallback: T): Promise<T> {
  try {
    const v = await kv.get(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Append one sample to that day's list. Samples expire after 60 days. */
export async function appendSample(kv: KV, s: Sample): Promise<void> {
  const key = dayKey(s[0]);
  const list = await getJson<Sample[]>(kv, key, []);
  if (list.length && list.at(-1)![0] >= s[0]) return; // already recorded
  list.push(s);
  await kv.put(key, JSON.stringify(list), { expirationTtl: 60 * DAY });
}

/** All samples between two times (unix seconds), oldest first. */
export async function readSamples(kv: KV, fromSec: number, toSec: number): Promise<Sample[]> {
  const keys: string[] = [];
  for (let t = Math.floor(fromSec / DAY) * DAY; t <= toSec; t += DAY) keys.push(dayKey(t));
  const lists = await Promise.all(keys.map((k) => getJson<Sample[]>(kv, k, [])));
  return lists.flat().filter(([t]) => t >= fromSec && t <= toSec).sort((a, b) => a[0] - b[0]);
}

export async function saveReport(kv: KV, r: Report): Promise<void> {
  await kv.put(`report:${r.week}`, JSON.stringify(r));
  const index = await getJson<string[]>(kv, "reports:index", []);
  const next = [r.week, ...index.filter((w) => w !== r.week)].sort().reverse().slice(0, 104);
  await kv.put("reports:index", JSON.stringify(next));
}

export async function listReports(kv: KV, limit = 8): Promise<Report[]> {
  const index = await getJson<string[]>(kv, "reports:index", []);
  const reports = await Promise.all(index.slice(0, limit).map((w) => getJson<Report | null>(kv, `report:${w}`, null)));
  return reports.filter((r): r is Report => r !== null);
}

export const getFlag = (kv: KV, key: string) => kv.get(`flag:${key}`);
export const setFlag = (kv: KV, key: string, value: string) => kv.put(`flag:${key}`, value);
