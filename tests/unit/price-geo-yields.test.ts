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
