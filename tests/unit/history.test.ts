import { describe, expect, it } from "vitest";
import { collectingHtml, gasHistory, queueHistoryHtml, sparkPath } from "../../src/lib/history";
import type { Sample } from "../../src/lib/weather";

const T = 1796918401;

describe("history helpers", () => {
  it("draws a path that spans the box and handles a flat line", () => {
    const d = sparkPath([1, 2, 3]);
    expect(d.startsWith("M0.0,")).toBe(true);
    expect(d).toContain("L600.0,4.0"); // highest value at the top
    expect(sparkPath([2, 2])).toMatch(/^M0\.0,40\.0 L600\.0,40\.0$/); // flat line sits mid-height
    expect(sparkPath([1])).toBe("");
  });
  it("labels the gas chart by how much history there is", () => {
    const s: Sample[] = [0, 1, 2, 3].map((i) => [T - 3 * 3600 + i * 3600, 0.5 + i / 10, 0.5, 3000]);
    const h = gasHistory(s, T)!;
    expect(h.label).toBe("Base fee · last 3 hours");
    expect(h.range).toBe("low 0.500 · high 0.800 gwei");
    expect(h.series).toHaveLength(4);
    expect(gasHistory(s.slice(0, 2), T)).toBeNull();
  });
  it("shows progress instead of a blank weather card", () => {
    const html = collectingHtml([[T, 0.7, 0.58, 1455, 10]], [[T, 2, 397633.4, 4458, 256]]);
    expect(html).toContain("1 of 12 readings");
    expect(html).toContain("width:8%");
    expect(html).toContain("0.700 gwei");
    expect(html).toContain("397,633 ETH");
  });
  it("hides the queue table until day 3", () => {
    expect(queueHistoryHtml("<tr></tr>", 1, "December 10, 2026")).toContain("Day 1 of 14");
    expect(queueHistoryHtml("<tr><td>x</td></tr>", 3, "December 10, 2026")).toContain("<table");
  });
});
