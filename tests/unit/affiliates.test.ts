import { describe, it, expect } from "vitest";
import { AFFILIATES, linkFor, isGeoGated } from "../../src/data/affiliates";

describe("affiliates", () => {
  it("falls back to the official site when no affiliate link is set", () => {
    expect(linkFor("ledger")).toBe(AFFILIATES.ledger.affiliateUrl || "https://www.ledger.com");
  });
  it("gates exchanges only", () => {
    expect(isGeoGated("coinbase")).toBe(true);
    expect(isGeoGated("kraken")).toBe(true);
    expect(isGeoGated("ledger")).toBe(false);
    expect(isGeoGated("koinly")).toBe(false);
  });
  it("uses https everywhere", () => {
    for (const id of Object.keys(AFFILIATES) as (keyof typeof AFFILIATES)[]) {
      expect(linkFor(id)).toMatch(/^https:\/\//);
    }
  });
});
