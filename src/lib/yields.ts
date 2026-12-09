import { fetchJson } from "./fetchJson";
import { ok, unavailable, type Fetch, type Result } from "./types";

export const YIELDS_URL = "https://yields.llama.fi/pools";

export type Kind = "liquid-staking" | "restaking";

export interface YieldRow {
  id: string;
  name: string; // provider name shown to readers
  symbol: string; // token, e.g. stETH
  kind: Kind;
  apy: number; // percent
  tvlUsd: number;
  risk: string; // one plain sentence
  url: string; // provider's official site (not an affiliate link)
}

interface Pool {
  id: string;
  name: string;
  symbol: string;
  project: RegExp;
  kind: Kind;
  risk: string;
  url: string;
}

/** Curated pools. Matched on Ethereum mainnet by symbol + a loose project pattern. */
export const POOLS: Pool[] = [
  { id: "lido", name: "Lido", symbol: "stETH", project: /lido/i, kind: "liquid-staking", url: "https://lido.fi",
    risk: "The largest and longest-running option; risk is mainly smart-contract bugs and the token briefly trading below ETH." },
  { id: "rocketpool", name: "Rocket Pool", symbol: "rETH", project: /rocket/i, kind: "liquid-staking", url: "https://rocketpool.net",
    risk: "Run by many independent node operators; smaller market than stETH, so selling large amounts can cost more." },
  { id: "coinbase", name: "Coinbase", symbol: "cbETH", project: /coinbase/i, kind: "liquid-staking", url: "https://www.coinbase.com/cbeth",
    risk: "Run by one regulated company; you rely on Coinbase operating well and not freezing the token." },
  { id: "frax", name: "Frax", symbol: "sfrxETH", project: /frax/i, kind: "liquid-staking", url: "https://frax.finance",
    risk: "Relies on Frax's own validator set and contracts; more moving parts than the simplest options." },
  { id: "stader", name: "Stader", symbol: "ETHx", project: /stader/i, kind: "liquid-staking", url: "https://www.staderlabs.com",
    risk: "Smaller and newer; contract risk and thinner markets for selling." },
  { id: "etherfi", name: "ether.fi", symbol: "weETH", project: /ether\.?fi/i, kind: "restaking", url: "https://www.ether.fi",
    risk: "Restaking adds extra services that can penalize (slash) your stake; more layers, more ways to lose." },
  { id: "renzo", name: "Renzo", symbol: "ezETH", project: /renzo/i, kind: "restaking", url: "https://www.renzoprotocol.com",
    risk: "Restaking with added slashing risk; ezETH has traded well below ETH before during market stress." },
  { id: "kelp", name: "Kelp", symbol: "rsETH", project: /kelp/i, kind: "restaking", url: "https://kelpdao.xyz",
    risk: "Restaking with added slashing and contract risk; withdrawals can take days." },
  { id: "swell", name: "Swell", symbol: "swETH", project: /swell/i, kind: "liquid-staking", url: "https://www.swellnetwork.io",
    risk: "Smaller provider; contract risk and thinner markets for selling." },
];

interface LlamaPool {
  chain?: string;
  project?: string;
  symbol?: string;
  tvlUsd?: number;
  apy?: number | null;
}

export function pickYields(raw: unknown): YieldRow[] {
  const list: LlamaPool[] = Array.isArray((raw as any)?.data) ? (raw as any).data : [];
  const rows: YieldRow[] = [];
  for (const p of POOLS) {
    const best = list
      .filter(
        (x) =>
          x.chain === "Ethereum" &&
          typeof x.symbol === "string" &&
          x.symbol.toUpperCase() === p.symbol.toUpperCase() &&
          typeof x.project === "string" &&
          p.project.test(x.project) &&
          Number.isFinite(x.apy) &&
          Number.isFinite(x.tvlUsd),
      )
      .sort((a, b) => (b.tvlUsd ?? 0) - (a.tvlUsd ?? 0))[0];
    if (!best) continue;
    rows.push({
      id: p.id, name: p.name, symbol: p.symbol, kind: p.kind, risk: p.risk, url: p.url,
      apy: Math.round((best.apy as number) * 100) / 100,
      tvlUsd: Math.round(best.tvlUsd as number),
    });
  }
  return rows.sort((a, b) => b.tvlUsd - a.tvlUsd);
}

export async function getYields(fetchFn: Fetch): Promise<Result<YieldRow[]>> {
  try {
    const rows = pickYields(await fetchJson(fetchFn, YIELDS_URL, {}, 15000));
    if (rows.length === 0) throw new Error("no curated pools found");
    return ok(rows, "DefiLlama");
  } catch {
    return unavailable("DefiLlama");
  }
}
