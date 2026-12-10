import { fetchJson } from "./fetchJson";
import { ok, unavailable, type Fetch, type Result } from "./types";

/** Free, keyless public Ethereum RPCs, tried in order (the last one that worked goes first). */
export const RPCS = [
  { url: "https://ethereum-rpc.publicnode.com", name: "PublicNode RPC" },
  { url: "https://eth.drpc.org", name: "dRPC" },
  { url: "https://1rpc.io/eth", name: "1RPC" },
  { url: "https://eth.merkle.io", name: "Merkle RPC" },
  { url: "https://mainnet.gateway.tenderly.co", name: "Tenderly gateway" },
  { url: "https://eth.llamarpc.com", name: "LlamaRPC" },
];

/** Index of the provider that last answered, per worker instance. */
let preferred = 0;
export const resetPreferred = () => { preferred = 0; };

export interface Chain {
  blockNumber: number;
  baseFeeGwei: number;
  gasUsedRatio: number;
  txCount: number;
  /** Blobs in the block (layer-2 data); 0 if the field is missing. */
  blobs: number;
  timestamp: number;
  priorityGwei: { slow: number; standard: number; fast: number };
}

const hex = (v: unknown): number => {
  if (typeof v !== "string" || !/^0x[0-9a-f]+$/i.test(v)) throw new Error(`bad hex: ${String(v)}`);
  return parseInt(v, 16);
};
const gwei = (wei: number) => wei / 1e9;
/** Gas per blob (EIP-4844): 2**17. */
const BLOB_GAS = 131_072;

async function rpc(fetchFn: Fetch, url: string, method: string, params: unknown[]): Promise<any> {
  const body = await fetchJson(fetchFn, url, {
    method: "POST",
    // Workers send no User-Agent by default, and many providers' bot filters reject that.
    headers: { "content-type": "application/json", "user-agent": "ethfi.xyz (+https://ethfi.xyz/about)" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  }, 3000);
  const r = body as { result?: unknown; error?: unknown };
  if (!r || r.result === undefined || r.result === null) throw new Error(`rpc ${method} failed`);
  return r.result;
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

export async function readChain(fetchFn: Fetch, url: string): Promise<Chain> {
  const [block, hist] = await Promise.all([
    rpc(fetchFn, url, "eth_getBlockByNumber", ["latest", false]),
    rpc(fetchFn, url, "eth_feeHistory", ["0xa", "latest", [10, 50, 90]]),
  ]);
  const gasLimit = hex(block.gasLimit);
  const rewards: string[][] = Array.isArray(hist?.reward) ? hist.reward : [];
  const col = (i: number) => gwei(median(rewards.map((r) => hex(r[i]))));
  return {
    blockNumber: hex(block.number),
    baseFeeGwei: gwei(hex(block.baseFeePerGas)),
    gasUsedRatio: gasLimit ? hex(block.gasUsed) / gasLimit : 0,
    txCount: Array.isArray(block.transactions) ? block.transactions.length : 0,
    blobs: block.blobGasUsed ? Math.round(hex(block.blobGasUsed) / BLOB_GAS) : 0,
    timestamp: hex(block.timestamp),
    priorityGwei: { slow: col(0), standard: col(1), fast: col(2) },
  };
}

export async function getChain(fetchFn: Fetch): Promise<Result<Chain>> {
  const order = [preferred, ...RPCS.keys()].filter((i, k, a) => a.indexOf(i) === k);
  for (const i of order) {
    try {
      const r = ok(await readChain(fetchFn, RPCS[i].url), RPCS[i].name);
      preferred = i;
      return r;
    } catch {
      /* try next provider */
    }
  }
  return unavailable("Public Ethereum RPC");
}
