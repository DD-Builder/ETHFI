import { fetchJson } from "./fetchJson";
import { ok, unavailable, type Fetch, type Result } from "./types";

/** DefiLlama's open yields API: pools for deposit rates, lendBorrow for borrow rates and sizes. */
export const POOLS_URL = "https://yields.llama.fi/pools";
export const LEND_BORROW_URL = "https://yields.llama.fi/lendBorrow";

export type AssetGroup = "eth" | "stable";

export interface RateRow {
  id: string; // e.g. "aave-usdc"
  asset: string; // what readers see: ETH, USDC, USDT, DAI, USDS
  group: AssetGroup;
  protocol: string; // Aave, Spark, Compound, Sky
  url: string; // the protocol's official site (never an affiliate link)
  earn: number | null; // deposit APY from interest, percent (rewards excluded)
  rewards: number | null; // extra APY paid in reward tokens, shown separately, percent
  borrow: number | null; // borrow APY, percent (null when the market can't be borrowed from)
  suppliedUsd: number;
  borrowedUsd: number | null;
  maxLtv: number | null; // most you can borrow against this asset as collateral, 0–1
  note?: string;
}

interface Market {
  protocol: string;
  project: string; // DefiLlama project slug, matched exactly
  url: string;
  assets: { symbol: string; asset: string; group: AssetGroup; note?: string }[];
}

/**
 * Curated lending markets on Ethereum mainnet: the large, long-running ones only.
 * Main markets only (no side "instances", farms or isolated vaults), so rates are comparable.
 */
export const MARKETS: Market[] = [
  { protocol: "Aave", project: "aave-v3", url: "https://aave.com",
    assets: [
      { symbol: "WETH", asset: "ETH", group: "eth" },
      { symbol: "USDC", asset: "USDC", group: "stable" },
      { symbol: "USDT", asset: "USDT", group: "stable" },
      { symbol: "DAI", asset: "DAI", group: "stable" },
    ] },
  { protocol: "Spark", project: "sparklend", url: "https://spark.fi",
    assets: [
      { symbol: "WETH", asset: "ETH", group: "eth" },
      { symbol: "USDS", asset: "USDS", group: "stable" },
      { symbol: "DAI", asset: "DAI", group: "stable" },
      { symbol: "USDT", asset: "USDT", group: "stable" },
      { symbol: "USDC", asset: "USDC", group: "stable" },
    ] },
  { protocol: "Compound", project: "compound-v3", url: "https://compound.finance",
    assets: [
      { symbol: "ETH", asset: "ETH", group: "eth" },
      { symbol: "USDC", asset: "USDC", group: "stable" },
      { symbol: "USDT", asset: "USDT", group: "stable" },
    ] },
  { protocol: "Sky", project: "sky-lending", url: "https://sky.money",
    assets: [{ symbol: "SUSDS", asset: "USDS", group: "stable", note: "Savings rate: deposit only, no borrowing" }] },
];

/** Markets smaller than this are left out: their rates swing on a single deposit. */
export const MIN_SUPPLY_USD = 5_000_000;

interface LlamaPool { pool?: string; chain?: string; project?: string; symbol?: string; poolMeta?: string | null; tvlUsd?: number; apyBase?: number | null; apyReward?: number | null; apy?: number | null }
interface LlamaLB { pool?: string; apyBaseBorrow?: number | null; totalSupplyUsd?: number | null; totalBorrowUsd?: number | null; ltv?: number | null; borrowable?: boolean | null }

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const pct = (v: number | null) => (v === null ? null : Math.round(v * 100) / 100);

export function pickRates(poolsRaw: unknown, lbRaw: unknown): RateRow[] {
  const pools: LlamaPool[] = Array.isArray((poolsRaw as any)?.data) ? (poolsRaw as any).data : [];
  const lb: LlamaLB[] = Array.isArray(lbRaw) ? (lbRaw as LlamaLB[]) : [];
  const byPool = new Map(lb.filter((x) => typeof x.pool === "string").map((x) => [x.pool as string, x]));
  const rows: RateRow[] = [];
  for (const m of MARKETS) {
    for (const a of m.assets) {
      const best = pools
        .filter((p) => p.chain === "Ethereum" && p.project === m.project && p.symbol?.toUpperCase() === a.symbol && !p.poolMeta && num(p.tvlUsd) !== null)
        .sort((x, y) => (y.tvlUsd ?? 0) - (x.tvlUsd ?? 0))[0];
      if (!best) continue;
      const l = best.pool ? byPool.get(best.pool) : undefined;
      const supplied = num(l?.totalSupplyUsd) ?? (best.tvlUsd as number);
      if (supplied < MIN_SUPPLY_USD) continue;
      const earn = num(best.apyBase) ?? num(best.apy);
      const borrow = num(l?.apyBaseBorrow);
      if (earn === null && borrow === null) continue;
      const reward = num(best.apyReward);
      const ltv = num(l?.ltv);
      rows.push({
        id: `${m.protocol.toLowerCase()}-${a.asset.toLowerCase()}`,
        asset: a.asset, group: a.group, protocol: m.protocol, url: m.url,
        earn: pct(earn),
        rewards: reward && reward > 0 ? pct(reward) : null,
        borrow: pct(borrow),
        suppliedUsd: Math.round(supplied),
        borrowedUsd: num(l?.totalBorrowUsd) === null ? null : Math.round(l!.totalBorrowUsd as number),
        maxLtv: ltv && ltv > 0 && ltv < 1 ? Math.round(ltv * 1000) / 1000 : null,
        ...(a.note ? { note: a.note } : {}),
      });
    }
  }
  return rows.sort((x, y) => (x.group === y.group ? y.suppliedUsd - x.suppliedUsd : x.group === "eth" ? -1 : 1));
}

/** Share of deposits currently lent out, 0–1. High use means higher rates and slower withdrawals. */
export const utilization = (r: Pick<RateRow, "suppliedUsd" | "borrowedUsd">) =>
  r.borrowedUsd === null || r.suppliedUsd <= 0 ? null : Math.min(1, r.borrowedUsd / r.suppliedUsd);

/** Summary ranges by asset group, for the headline tiles. */
export function summarize(rows: RateRow[]) {
  const range = (xs: (number | null)[]) => {
    const v = xs.filter((x): x is number => x !== null && x > 0);
    return v.length ? { lo: Math.min(...v), hi: Math.max(...v) } : null;
  };
  const g = (k: AssetGroup) => rows.filter((r) => r.group === k);
  return {
    stableEarn: range(g("stable").map((r) => r.earn)),
    stableBorrow: range(g("stable").map((r) => r.borrow)),
    ethEarn: range(g("eth").map((r) => r.earn)),
    ethBorrow: range(g("eth").map((r) => r.borrow)),
  };
}

/**
 * Borrowing against ETH: the loan-to-value now, and the ETH price at which the
 * loan reaches the market's maximum loan-to-value. Liquidation happens a little
 * past that point (each app sets its own threshold), so this is an early warning.
 */
export function borrowCheck(collateralEth: number, borrowUsd: number, ethUsd: number, maxLtv: number) {
  if (!(collateralEth > 0) || !(borrowUsd >= 0) || !(ethUsd > 0) || !(maxLtv > 0)) return null;
  const ltv = borrowUsd / (collateralEth * ethUsd);
  const limitPrice = borrowUsd / (collateralEth * maxLtv);
  return { ltv, limitPrice, dropPct: Math.max(0, 1 - limitPrice / ethUsd), overLimit: ltv >= maxLtv };
}

export async function getRates(fetchFn: Fetch): Promise<Result<RateRow[]>> {
  try {
    const [pools, lb] = await Promise.all([
      fetchJson(fetchFn, POOLS_URL, {}, 20000),
      fetchJson(fetchFn, LEND_BORROW_URL, {}, 20000),
    ]);
    const rows = pickRates(pools, lb);
    if (rows.length < 3) throw new Error("too few markets found");
    return ok(rows, "DefiLlama");
  } catch {
    return unavailable("DefiLlama");
  }
}
