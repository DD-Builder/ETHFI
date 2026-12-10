import { describe, it, expect } from "vitest";
import { liveValues, embedJson } from "../../src/lib/liveValues";

const chain = { status: "ok" as const, source: "x", updatedAt: "2026-01-01T00:00:00Z",
  data: { blockNumber: 27, baseFeeGwei: 0.5, gasUsedRatio: 0.5, txCount: 100, blobs: 3, timestamp: 0, priorityGwei: { slow: 0, standard: 0, fast: 0 } } };
const price = { status: "ok" as const, source: "y", updatedAt: "2026-01-01T00:00:00Z", data: { usd: 3000, change24h: 1.5 } };

describe("liveValues", () => {
  it("fills every key from good data", () => {
    const v = liveValues(chain, price);
    expect(v.block).toBe("27");
    expect(v["atis-letter"]).toBe("ALFA"); // hour 0 of the epoch: the letter follows the hour, not the block
    expect(v["atis-cond"]).toBe("CAVU — GOOD TIME TO SEND");
    expect(v.ethusd).toBe("$3,000");
    expect(v.sendusd).toBe("$0.03");
    expect(v["eth-change"]).toBe("+1.50% today");
  });
  it("omits keys when data is unavailable", () => {
    const v = liveValues({ status: "unavailable", source: "x" }, null);
    expect(v.block).toBeUndefined();
    expect(v["atis-cond"]).toBe("DATA UNAVAILABLE");
  });
  it("embeds JSON safely", () => {
    expect(embedJson({ a: "</script>" })).not.toContain("</script>");
  });
});
