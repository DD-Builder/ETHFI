/** Cloudflare KV storage for weather samples and weekly reports. */
import type { BeaconSample, Report, Sample } from "./weather";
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

type Row = [number, ...unknown[]];
const keyFor = (prefix: string, sec: number) => prefix + ":" + new Date(sec * 1000).toISOString().slice(0, 10);

/** Append one row to that day's list under `prefix`. Rows expire after 60 days. */
async function appendRow<T extends Row>(kv: KV, prefix: string, row: T): Promise<void> {
  const key = keyFor(prefix, row[0]);
  const list = await getJson<T[]>(kv, key, []);
  if (list.length && list.at(-1)![0] >= row[0]) return; // already recorded
  list.push(row);
  await kv.put(key, JSON.stringify(list), { expirationTtl: 60 * DAY });
}

async function readRows<T extends Row>(kv: KV, prefix: string, fromSec: number, toSec: number): Promise<T[]> {
  const keys: string[] = [];
  for (let t = Math.floor(fromSec / DAY) * DAY; t <= toSec; t += DAY) keys.push(keyFor(prefix, t));
  const lists = await Promise.all(keys.map((k) => getJson<T[]>(kv, k, [])));
  return lists.flat().filter(([t]) => t >= fromSec && t <= toSec).sort((a, b) => a[0] - b[0]);
}

/** Gas samples (every 15 minutes). */
export const appendSample = (kv: KV, s: Sample) => appendRow(kv, "s", s);
export const readSamples = (kv: KV, fromSec: number, toSec: number) => readRows<Sample>(kv, "s", fromSec, toSec);

/** Beacon chain samples (hourly). */
export const appendBeacon = (kv: KV, b: BeaconSample) => appendRow(kv, "b", b);
export const readBeacon = (kv: KV, fromSec: number, toSec: number) => readRows<BeaconSample>(kv, "b", fromSec, toSec);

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
