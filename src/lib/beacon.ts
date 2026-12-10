/**
 * Beacon chain (consensus layer) readings from the standard, public Beacon API.
 * No keys, no accounts: every beacon node serves these same endpoints.
 */
import { fetchJson } from "./fetchJson";
import { ok, unavailable, type Fetch, type Result } from "./types";

export const BEACON_URLS = ["https://ethereum-beacon-api.publicnode.com"];
const HEADERS = { accept: "application/json", "user-agent": "ethfi.xyz (+https://ethfi.xyz/about)" };

/** Mainnet timing. */
export const SECONDS_PER_EPOCH = 32 * 12;

export interface Beacon {
  slot: number;
  epoch: number;
  finalizedEpoch: number;
  /** Epochs between the head and the last finalized checkpoint (2 is normal). */
  finalityLag: number;
  /** ETH waiting in the deposit (entry) queue to start staking. */
  entryQueueEth: number;
  entryQueueCount: number;
  /** Protocol maximum for ETH entering or exiting per epoch (from the chain's own spec). */
  churnEthPerEpoch: number;
}

const int = (v: unknown) => {
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n < 0) throw new Error("bad integer");
  return n;
};

/** Sum the "amount" fields (gwei) without parsing a multi-megabyte body into objects. */
export function sumPendingDeposits(body: string): { eth: number; count: number } {
  if (!body.includes('"data"')) throw new Error("not a pending_deposits response");
  const re = /"amount"\s*:\s*"(\d+)"/g;
  let gwei = 0n, count = 0;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    gwei += BigInt(m[1]);
    count++;
  }
  return { eth: Number(gwei / 1_000_000n) / 1000, count };
}

async function text(fetchFn: Fetch, url: string): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetchFn(url, { headers: HEADERS, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url.split("/").slice(-1)[0]}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/** Pauses between requests (tests set these to 0). Public nodes rate-limit bursts from cloud IPs. */
export const beaconTiming = { gapMs: 400, retryMs: 3000 };
const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

/** Protocol constant since Pectra: MAX_PER_EPOCH_ACTIVATION_EXIT_CHURN_LIMIT = 256 ETH (in gwei). */
export const ACTIVATION_CHURN_GWEI = 256_000_000_000;

export async function readBeacon(fetchFn: Fetch, base: string): Promise<Beacon> {
  // One request at a time: a burst of parallel requests gets HTTP 429 from public nodes.
  const fin = (await fetchJson(fetchFn, `${base}/eth/v1/beacon/states/head/finality_checkpoints`, { headers: HEADERS })) as any;
  await sleep(beaconTiming.gapMs);
  const head = (await fetchJson(fetchFn, `${base}/eth/v1/beacon/headers/head`, { headers: HEADERS })) as any;
  await sleep(beaconTiming.gapMs);
  const deposits = await text(fetchFn, `${base}/eth/v1/beacon/states/head/pending_deposits`);
  const spec = { data: { MAX_PER_EPOCH_ACTIVATION_EXIT_CHURN_LIMIT: String(ACTIVATION_CHURN_GWEI) } };
  const slot = int(head?.data?.header?.message?.slot);
  const epoch = Math.floor(slot / 32);
  const finalizedEpoch = int(fin?.data?.finalized?.epoch);
  const churnGwei = int(spec?.data?.MAX_PER_EPOCH_ACTIVATION_EXIT_CHURN_LIMIT);
  const q = sumPendingDeposits(deposits);
  return {
    slot,
    epoch,
    finalizedEpoch,
    finalityLag: Math.max(0, epoch - finalizedEpoch),
    entryQueueEth: q.eth,
    entryQueueCount: q.count,
    churnEthPerEpoch: churnGwei / 1e9,
  };
}

/** Why the last getBeacon() call failed (for the job log), or "" if it succeeded. */
export let lastBeaconError = "";

export async function getBeacon(fetchFn: Fetch): Promise<Result<Beacon>> {
  const errors: string[] = [];
  for (const base of BEACON_URLS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const b = ok(await readBeacon(fetchFn, base), "Public beacon node");
        lastBeaconError = "";
        return b;
      } catch (e) {
        if (attempt === 0) await sleep(beaconTiming.retryMs);
        errors.push(`${new URL(base).host}: ${e instanceof Error ? e.message : String(e)}`.slice(0, 160));
      }
    }
  }
  lastBeaconError = errors.join(" | ");
  return unavailable("Public beacon node");
}

/**
 * Rough days to clear the entry queue at the protocol's maximum pace. The real pace can be
 * slower, so callers should present this as approximate.
 */
export const queueDays = (queueEth: number, churnEthPerEpoch: number) =>
  churnEthPerEpoch > 0 ? (queueEth / churnEthPerEpoch) * SECONDS_PER_EPOCH / 86_400 : null;
