import { describe, expect, it } from "vitest";
import { fmtWait, queueHistoryRows, queueValues } from "../../src/lib/stakingQueue";
import type { BeaconSample } from "../../src/lib/weather";

const T = 1796919301; // 2026-12-10 16:15 UTC
const s: BeaconSample = [T, 2, 397633.4, 4458, 256];

describe("staking queue page", () => {
  it("formats waits in hours or days", () => {
    expect(fmtWait(null)).toBe("—");
    expect(fmtWait(0.02)).toBe("under an hour");
    expect(fmtWait(0.75)).toBe("about 18 hours");
    expect(fmtWait(6.9)).toBe("about 6.9 days");
    expect(fmtWait(23.4)).toBe("about 23 days");
  });
  it("turns the latest reading into page values", () => {
    const v = queueValues([s], T + 600)!;
    expect(v["q-eth"]).toBe("397,633 ETH");
    expect(v["q-count"]).toBe("4,458");
    expect(v["q-wait"]).toBe("about 6.9 days"); // 397,633 / 256 epochs × 6.4 min
    expect(v["q-final"]).toBe("Finalizing normally");
    expect(v["q-updated"]).toBe("2026-12-10 16:15 UTC");
    expect(queueValues([[T, 9, 1, 1, 256]], T)!["q-final"]).toContain("Delayed");
  });
  it("hides stale readings", () => {
    expect(queueValues([s], T + 7 * 3600)).toBeNull();
    expect(queueValues([], T)).toBeNull();
  });
  it("keeps one row per day, newest first", () => {
    const rows = queueHistoryRows([[T - 86400, 2, 100000, 3, 256], [T - 3600, 2, 1, 1, 256], s]);
    expect(rows.match(/<tr>/g)).toHaveLength(2);
    expect(rows.indexOf("2026-12-10")).toBeLessThan(rows.indexOf("2026-12-09"));
    expect(rows).toContain("397,633 ETH");
  });
});
