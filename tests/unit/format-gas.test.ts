import { describe, it, expect, vi, afterEach } from "vitest";
import { fmtGwei, fmtUsd, timeAgo, zulu, natoLetter, atisLetter } from "../../src/lib/format";
import { costUsd, verdict, stakeIncome } from "../../src/lib/gas";
import { createPoller } from "../../src/scripts/poll";

describe("format", () => {
  it("gwei precision", () => {
    expect(fmtGwei(0.4567)).toBe("0.457");
    expect(fmtGwei(4.567)).toBe("4.57");
    expect(fmtGwei(45.67)).toBe("45.7");
  });
  it("usd", () => {
    expect(fmtUsd(0.63)).toBe("$0.63");
    expect(fmtUsd(0.004)).toBe("<$0.01");
    expect(fmtUsd(3185.2)).toBe("$3,185");
    expect(fmtUsd(27.9e9)).toBe("$27.9B");
  });
  it("timeAgo", () => {
    const t = Date.parse("2026-01-01T00:00:00Z");
    expect(timeAgo("2026-01-01T00:00:00Z", t + 2000)).toBe("just now");
    expect(timeAgo("2026-01-01T00:00:00Z", t + 12000)).toBe("12s ago");
    expect(timeAgo("2026-01-01T00:00:00Z", t + 180000)).toBe("3 min ago");
  });
  it("zulu and ATIS letter", () => {
    expect(zulu(new Date("2026-01-01T09:05:00Z"))).toBe("0905Z");
    expect(natoLetter(0)).toBe("ALFA");
    expect(natoLetter(27)).toBe("BRAVO");
    // ATIS editions change on the hour, not every block
    expect(atisLetter(3600 * 27)).toBe("BRAVO");
    expect(atisLetter(3600 * 27 + 3599)).toBe("BRAVO");
    expect(atisLetter(3600 * 28)).toBe("CHARLIE");
  });
});

describe("gas", () => {
  it("costUsd", () => expect(costUsd(21000, 10, 3000)).toBeCloseTo(0.63));
  it("verdict levels", () => {
    expect(verdict(0.4, 0.5).level).toBe("cavu");
    expect(verdict(0.4, 0.95).level).toBe("fair");
    expect(verdict(3, 0.5).level).toBe("fair");
    expect(verdict(12, 0.5).level).toBe("marginal");
  });
  it("stakeIncome", () => {
    const r = stakeIncome(2, 3, 3000);
    expect(r.ethYr).toBeCloseTo(0.06);
    expect(r.usdYr).toBeCloseTo(180);
    expect(stakeIncome(-1, 3, 3000).ethYr).toBe(0);
  });
});

describe("createPoller", () => {
  afterEach(() => vi.useRealTimers());
  it("skips while hidden and runs on return", () => {
    vi.useFakeTimers();
    let listener: () => void = () => {};
    const doc = {
      hidden: false,
      addEventListener: (_: string, l: () => void) => (listener = l),
      removeEventListener: () => {},
    } as any;
    const fn = vi.fn();
    const p = createPoller(fn, 1000, doc);
    expect(fn).toHaveBeenCalledTimes(1);
    doc.hidden = true;
    vi.advanceTimersByTime(3000);
    expect(fn).toHaveBeenCalledTimes(1);
    doc.hidden = false;
    listener();
    expect(fn).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(3);
    p.stop();
  });
});
