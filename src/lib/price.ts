import { fetchJson } from "./fetchJson";
import { ok, unavailable, type Fetch, type Result } from "./types";

export const PRICE_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true";

export interface Price {
  usd: number;
  change24h: number;
}

export async function getPrice(fetchFn: Fetch): Promise<Result<Price>> {
  try {
    const j = (await fetchJson(fetchFn, PRICE_URL, { headers: { accept: "application/json" } })) as any;
    const usd = Number(j?.ethereum?.usd);
    const change24h = Number(j?.ethereum?.usd_24h_change ?? 0);
    if (!Number.isFinite(usd) || usd <= 0) throw new Error("bad price");
    return ok({ usd, change24h: Number.isFinite(change24h) ? change24h : 0 }, "CoinGecko");
  } catch {
    return unavailable("CoinGecko");
  }
}
