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

import { pickRates, summarize, utilization, borrowCheck, getRates } from "../../src/lib/rates";

describe("rates", () => {
  const POOLS = { data: [
    { pool: "a", chain: "Ethereum", project: "aave-v3", symbol: "USDC", poolMeta: null, tvlUsd: 4e8, apyBase: 3.33, apyReward: null },
    { pool: "a2", chain: "Ethereum", project: "aave-v3", symbol: "USDC", poolMeta: "Umbrella", tvlUsd: 9e9, apyBase: 9, apyReward: 2 },
    { pool: "b", chain: "Ethereum", project: "aave-v3", symbol: "WETH", poolMeta: null, tvlUsd: 4e8, apyBase: 1.39, apyReward: 0 },
    { pool: "c", chain: "Ethereum", project: "sky-lending", symbol: "SUSDS", poolMeta: null, tvlUsd: 3e9, apyBase: 3.8 },
    { pool: "d", chain: "Arbitrum", project: "aave-v3", symbol: "USDT", poolMeta: null, tvlUsd: 9e9, apyBase: 8 },
    { pool: "e", chain: "Ethereum", project: "sparklend", symbol: "USDC", poolMeta: null, tvlUsd: 1e6, apyBase: 20 },
    { pool: "f", chain: "Ethereum", project: "random-lend", symbol: "USDC", poolMeta: null, tvlUsd: 9e9, apyBase: 30 },
  ] };
  const LB = [
    { pool: "a", apyBaseBorrow: 4.43, totalSupplyUsd: 2.8e9, totalBorrowUsd: 2.4e9, ltv: 0 },
    { pool: "b", apyBaseBorrow: 1.96, totalSupplyUsd: 3.2e9, totalBorrowUsd: 2.7e9, ltv: 0.81 },
    { pool: "e", apyBaseBorrow: 21, totalSupplyUsd: 2e6, totalBorrowUsd: 1.9e6, ltv: 0 },
  ];
  it("keeps only curated main markets on Ethereum, big enough to matter", () => {
    const rows = pickRates(POOLS, LB);
    expect(rows.map((r) => r.id)).toEqual(["aave-eth", "sky-usds", "aave-usdc"]);
    expect(rows[0]).toMatchObject({ earn: 1.39, borrow: 1.96, suppliedUsd: 3.2e9, maxLtv: 0.81, rewards: null });
    expect(rows[1]).toMatchObject({ borrow: null, borrowedUsd: null });
    expect(rows[2].maxLtv).toBeNull();
    expect(utilization(rows[2])).toBeCloseTo(2.4 / 2.8);
    expect(utilization(rows[1])).toBeNull();
  });
  it("summarizes ranges by group", () => {
    const s = summarize(pickRates(POOLS, LB));
    expect(s.stableEarn).toEqual({ lo: 3.33, hi: 3.8 });
    expect(s.ethBorrow).toEqual({ lo: 1.96, hi: 1.96 });
  });
  it("works out the borrowing limit", () => {
    const c = borrowCheck(5, 6000, 3000, 0.8)!;
    expect(c.ltv).toBeCloseTo(0.4);
    expect(c.limitPrice).toBeCloseTo(1500);
    expect(c.dropPct).toBeCloseTo(0.5);
    expect(c.overLimit).toBe(false);
    expect(borrowCheck(1, 3000, 3000, 0.8)!.overLimit).toBe(true);
    expect(borrowCheck(0, 1, 3000, 0.8)).toBeNull();
  });
  it("is unavailable when the source fails or matches too little", async () => {
    expect((await getRates(fakeFetch(() => ({ data: [] })))).status).toBe("unavailable");
  });
});
