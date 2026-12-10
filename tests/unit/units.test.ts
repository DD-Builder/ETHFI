import { describe, expect, it } from "vitest";
import { feeWei, fromWei, group, toWei, usdToWei, weiToUsd } from "../../src/lib/units";

describe("toWei", () => {
  it("parses whole and fractional amounts exactly", () => {
    expect(toWei("1", "eth")).toBe(10n ** 18n);
    expect(toWei("0.000000000000000001", "eth")).toBe(1n);
    expect(toWei("1.5", "gwei")).toBe(1_500_000_000n);
    expect(toWei(".25", "eth")).toBe(250_000_000_000_000_000n);
    expect(toWei("1,234.5", "gwei")).toBe(1_234_500_000_000n);
    expect(toWei("42", "wei")).toBe(42n);
  });
  it("rejects junk, negatives and sub-wei precision", () => {
    for (const bad of ["", "abc", "-1", "1e18", "1.2.3", "0x10"]) expect(toWei(bad, "eth")).toBeNull();
    expect(toWei("0.5", "wei")).toBeNull();
    expect(toWei("1.0000000001", "gwei")).toBeNull();
    expect(toWei("1.000000000", "gwei")).toBe(1_000_000_000n); // trailing zeros are fine
  });
});

describe("fromWei", () => {
  it("formats and trims", () => {
    expect(fromWei(10n ** 18n, "eth")).toBe("1");
    expect(fromWei(1n, "eth")).toBe("0.000000000000000001");
    expect(fromWei(1_500_000_000n, "gwei")).toBe("1.5");
    expect(fromWei(123n, "wei")).toBe("123");
    expect(fromWei(0n, "eth")).toBe("0");
  });
  it("round-trips", () => {
    for (const v of ["3.14159", "0.000042", "1000000", "0.1"]) expect(fromWei(toWei(v, "eth")!, "eth")).toBe(v);
  });
});

describe("helpers", () => {
  it("groups thousands", () => {
    expect(group("1234567.891")).toBe("1,234,567.891");
    expect(group("999")).toBe("999");
  });
  it("converts USD both ways", () => {
    expect(weiToUsd(10n ** 18n, 3000)).toBe(3000);
    expect(usdToWei("3000", 3000)).toBe(10n ** 18n);
    expect(usdToWei("$1,500", 3000)).toBe(5n * 10n ** 17n);
    expect(usdToWei("10", 0)).toBeNull();
    expect(usdToWei("-1", 3000)).toBeNull();
  });
  it("computes fees", () => {
    expect(feeWei(21_000, "10")).toBe(210_000_000_000_000n); // 0.00021 ETH
    expect(fromWei(feeWei(21_000, "0.5")!, "eth")).toBe("0.0000105");
    expect(feeWei(1.5, "10")).toBeNull();
    expect(feeWei(21_000, "x")).toBeNull();
  });
});
