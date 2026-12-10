import { describe, it, expect } from "vitest";
import { getPrice } from "../../src/lib/price";
import { isRestricted } from "../../src/lib/geo";
import { getYields, pickYields } from "../../src/lib/yields";
import { fakeFetch } from "./helpers";

describe("getPrice", () => {
  it("reads usd and 24h change", async () => {
    const r = await getPrice(fakeFetch(() => ({ ethereum: { usd: 3123.45, usd_24h_change: -1.2 } })));
    expect(r.status === "ok" && r.data).toEqual({ usd: 3123.45, change24h: -1.2 });
  });
  it("is unavailable on garbage", async () => {
    expect((await getPrice(fakeFetch(() => ({ ethereum: {} })))).status).toBe("unavailable");
  });
  it("falls back to Kraken when CoinGecko refuses", async () => {
    const r = await getPrice(fakeFetch((url) => url.includes("coingecko")
      ? new Response("rate limited", { status: 429 })
      : url.includes("kraken") ? { error: [], result: { XETHZUSD: { c: ["3300.00", "0.1"], o: "3000.00" } } } : { last: "1", open: "1" }));
    expect(r.status === "ok" && r.source).toBe("Kraken");
    expect(r.status === "ok" && r.data.usd).toBe(3300);
    expect(r.status === "ok" && Math.round(r.data.change24h)).toBe(10);
  });
  it("falls back to Coinbase Exchange when the first two fail", async () => {
    const r = await getPrice(fakeFetch((url) => url.includes("coinbase")
      ? { open: "2000", last: "1900", high: "2100", low: "1800", volume: "1" }
      : url.includes("kraken") ? { error: ["EGeneral:Too many requests"], result: {} } : new Response("no", { status: 403 })));
    expect(r.status === "ok" && r.source).toBe("Coinbase Exchange");
    expect(r.status === "ok" && r.data.change24h).toBeCloseTo(-5);
  });
  it("sends a user agent", async () => {
    let ua = "";
    await getPrice((async (_u: any, init?: RequestInit) => { ua = (init?.headers as any)["user-agent"]; return new Response(JSON.stringify({ ethereum: { usd: 1 } })); }) as typeof fetch);
    expect(ua).toContain("ethfi.xyz");
  });
});

describe("isRestricted", () => {
  it("fails closed", () => {
    expect(isRestricted(null)).toBe(true);
    expect(isRestricted(undefined)).toBe(true);
    expect(isRestricted("XX")).toBe(true);
    expect(isRestricted("T1")).toBe(true);
    expect(isRestricted("GB")).toBe(true);
    expect(isRestricted("US")).toBe(false);
  });
});

const RAW = {
  status: "success",
  data: [
    { chain: "Ethereum", project: "lido", symbol: "STETH", tvlUsd: 27e9, apy: 2.711 },
    { chain: "Arbitrum", project: "lido", symbol: "STETH", tvlUsd: 99e9, apy: 9 },
    { chain: "Ethereum", project: "ether.fi-stake", symbol: "WEETH", tvlUsd: 4.8e9, apy: 2.94 },
    { chain: "Ethereum", project: "rocket-pool", symbol: "RETH", tvlUsd: 1.6e9, apy: null },
    { chain: "Ethereum", project: "random-farm", symbol: "STETH", tvlUsd: 1e12, apy: 50 },
    { chain: "Ethereum", project: "uniswap-v3", symbol: "USDC-WETH", tvlUsd: 5e8, apy: 12 },
  ],
};

describe("yields", () => {
  it("keeps only curated Ethereum pools, sorted by TVL", () => {
    const rows = pickYields(RAW);
    expect(rows.map((r) => r.id)).toEqual(["lido", "etherfi"]);
    expect(rows[0]).toMatchObject({ symbol: "stETH", apy: 2.71, tvlUsd: 27e9, kind: "liquid-staking" });
    expect(rows[1].kind).toBe("restaking");
  });
  it("is unavailable when nothing matches", async () => {
    expect((await getYields(fakeFetch(() => ({ data: [] })))).status).toBe("unavailable");
  });
  it("is ok with matches", async () => {
    const r = await getYields(fakeFetch(() => RAW));
    expect(r.status).toBe("ok");
  });
});
