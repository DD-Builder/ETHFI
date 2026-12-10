import { fetchJson } from "./fetchJson";
import { ok, unavailable, type Fetch, type Result } from "./types";

export interface Price {
  usd: number;
  /** Percent change over roughly the last day (source-dependent; see each source). */
  change24h: number;
}

/** Some public APIs refuse requests with no user agent; identify ourselves plainly. */
const HEADERS = { accept: "application/json", "user-agent": "ethfi.xyz (+https://ethfi.xyz/about)" };

interface Source {
  name: string;
  url: string;
  parse: (j: any) => Price;
}

const num = (v: unknown) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new Error("bad number");
  return n;
};
const pct = (now: number, then: number) => ((now - then) / then) * 100;

/** Tried in order. Free, keyless, public endpoints only. */
export const PRICE_SOURCES: Source[] = [
  {
    name: "CoinGecko",
    url: "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true",
    parse: (j) => {
      const usd = num(j?.ethereum?.usd);
      const c = Number(j?.ethereum?.usd_24h_change ?? 0);
      return { usd, change24h: Number.isFinite(c) ? c : 0 };
    },
  },
  {
    // Kraken public ticker: c[0] = last trade, o = opening price today (UTC).
    name: "Kraken",
    url: "https://api.kraken.com/0/public/Ticker?pair=ETHUSD",
    parse: (j) => {
      if (Array.isArray(j?.error) && j.error.length) throw new Error(String(j.error[0]));
      const t: any = Object.values(j?.result ?? {})[0];
      const usd = num(t?.c?.[0]);
      return { usd, change24h: pct(usd, num(t?.o)) };
    },
  },
  {
    // Coinbase Exchange public stats: open = price 24 hours ago, last = latest trade.
    name: "Coinbase Exchange",
    url: "https://api.exchange.coinbase.com/products/ETH-USD/stats",
    parse: (j) => {
      const usd = num(j?.last);
      return { usd, change24h: pct(usd, num(j?.open)) };
    },
  },
];

export async function getPrice(fetchFn: Fetch, sources: Source[] = PRICE_SOURCES): Promise<Result<Price>> {
  for (const s of sources) {
    try {
      const p = s.parse(await fetchJson(fetchFn, s.url, { headers: HEADERS }, 4000));
      return ok(p, s.name);
    } catch {
      /* try the next source */
    }
  }
  return unavailable("ETH price feeds");
}
