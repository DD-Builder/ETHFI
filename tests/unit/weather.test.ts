import { describe, it, expect } from "vitest";
import { isoWeek, previousWeek, summarize, postText, emailMarkdown, shouldAlert, reportHtml, headlineFor, DAY, type Sample } from "../../src/lib/weather";
import { appendSample, readSamples, listReports, type KV } from "../../src/lib/weatherStore";
import { linkFacet, parseEmailMode } from "../../src/lib/deliver";
import { runSample, runWeekly, guideFor } from "../../src/lib/weatherJobs";
import { fakeFetch, rpcOk } from "./helpers";

class MemKV implements KV {
  m = new Map<string, string>();
  async get(k: string) { return this.m.get(k) ?? null; }
  async put(k: string, v: string) { this.m.set(k, v); }
}

const MON = Date.parse("2026-12-07T00:00:00Z") / 1000; // a Monday

/** A week of 15-minute samples: cheap at night (UTC 02–06), pricier in the afternoon. */
function week(start = MON, base = 0.5): Sample[] {
  const out: Sample[] = [];
  for (let t = start; t < start + 7 * DAY; t += 900) {
    const h = new Date(t * 1000).getUTCHours();
    const g = base * (h >= 2 && h <= 6 ? 0.5 : h >= 14 && h <= 18 ? 1.6 : 1);
    out.push([t, g, 0.5, 3000 + (t - start) / DAY * 10]);
  }
  return out;
}

describe("weeks", () => {
  it("computes ISO week ids", () => {
    expect(isoWeek(new Date("2026-12-10T12:00:00Z")).id).toBe("2026-W50");
    expect(isoWeek(new Date("2027-01-01T12:00:00Z")).id).toBe("2026-W53");
    expect(isoWeek(new Date("2026-12-10T12:00:00Z")).monday.toISOString()).toBe("2026-12-07T00:00:00.000Z");
  });
  it("finds the week that just ended", () => {
    const p = previousWeek(new Date("2026-12-14T13:07:00Z"));
    expect(p.id).toBe("2026-W50");
    expect(p.start.toISOString()).toBe("2026-12-07T00:00:00.000Z");
    expect(p.end.toISOString()).toBe("2026-12-14T00:00:00.000Z");
  });
});

describe("summarize", () => {
  const range = previousWeek(new Date("2026-12-14T13:07:00Z"));
  it("returns null with too little data", () => {
    expect(summarize(week().slice(0, 5), range)).toBeNull();
  });
  it("summarizes a calm week", () => {
    const r = summarize(week(), range, { guide: { href: "/guides/avoid-scams", title: "Scams" } })!;
    expect(r.week).toBe("2026-W50");
    expect(r.samples).toBe(672);
    expect(r.levels.cavu).toBeGreaterThan(0.7);
    expect(r.headline).toMatch(/^Mostly CAVU/);
    expect(r.cheapestHourUtc).toBeGreaterThanOrEqual(2);
    expect(r.cheapestHourUtc).toBeLessThanOrEqual(6);
    expect(r.priciestHourUtc).toBeGreaterThanOrEqual(14);
    expect(r.price!.changePct).toBeGreaterThan(0);
    expect(r.sendUsd!.min).toBeLessThan(r.sendUsd!.max);
  });
  it("ignores samples outside the week", () => {
    const r = summarize([...week(MON - 7 * DAY, 20), ...week()], range)!;
    expect(r.samples).toBe(672);
    expect(r.baseFee.max).toBeLessThan(1);
  });
  it("headline for a gusty week", () => {
    expect(headlineFor({ cavu: 0.2, fair: 0.4, marginal: 0.4 })).toMatch(/^Gusty/);
  });
  it("renders text that fits social limits and never says guaranteed", () => {
    const r = summarize(week(), range, { yields: [{ id: "lido", name: "Lido", symbol: "stETH", kind: "liquid-staking", apy: 2.7, tvlUsd: 1, risk: "", url: "" }] })!;
    const p = postText(r);
    expect(p.length).toBeLessThanOrEqual(280);
    expect(p).toContain("ethfi.xyz/weather");
    const md = emailMarkdown(r);
    expect(md).toContain("stETH");
    expect(md).toContain("never promised");
    expect(md.toLowerCase()).not.toContain("guaranteed");
    expect(reportHtml(r)).toContain('id="2026-W50"');
  });
});

describe("shouldAlert", () => {
  const hist = week();
  const now = MON + 7 * DAY - 900;
  it("needs the last two samples in the bottom 10%", () => {
    const calm = [...hist.slice(0, -2), [now - 900, 0.1, 0.5, 3000], [now, 0.1, 0.5, 3000]] as Sample[];
    expect(shouldAlert(calm, now, null)).toBe(true);
    expect(shouldAlert(hist, now, null)).toBe(false);
  });
  it("sends at most one a week", () => {
    const calm = [...hist.slice(0, -2), [now - 900, 0.1, 0.5, 3000], [now, 0.1, 0.5, 3000]] as Sample[];
    expect(shouldAlert(calm, now, now - 3 * DAY)).toBe(false);
  });
  it("needs three days of history", () => {
    const short = hist.slice(-100);
    expect(shouldAlert(short, now, null)).toBe(false);
  });
});

describe("delivery helpers", () => {
  it("builds a Bluesky link facet with byte offsets", () => {
    const text = "Café report ethfi.xyz/weather";
    const [f] = linkFacet(text);
    expect(f.features[0].uri).toBe("https://ethfi.xyz/weather");
    expect(f.index.byteStart).toBe(new TextEncoder().encode("Café report ").length);
  });
  it("defaults modes to off", () => {
    expect(parseEmailMode(undefined)).toBe("off");
    expect(parseEmailMode("SEND")).toBe("off");
    expect(parseEmailMode("draft")).toBe("draft");
  });
  it("rotates guides, with taxes in season", () => {
    expect(guideFor("2027-W04", new Date("2027-01-25T13:00:00Z")).href).toBe("/guides/crypto-taxes-us");
    expect(guideFor("2026-W50", new Date("2026-12-14T13:00:00Z")).href).toMatch(/^\/guides\//);
  });
});

describe("jobs", () => {
  const upstream = (calls: string[]) =>
    fakeFetch((url, body) => {
      calls.push(url);
      if (url.includes("coingecko")) return { ethereum: { usd: 3000, usd_24h_change: 1 } };
      if (url.includes("llama")) return { data: [{ chain: "Ethereum", project: "lido", symbol: "STETH", tvlUsd: 1e10, apy: 2.7 }] };
      if (url.includes("buttondown")) return new Response("{}", { status: 201 });
      if (url.includes("createSession")) return { accessJwt: "jwt", did: "did:plc:x" };
      if (url.includes("createRecord")) return { uri: "at://x" };
      return rpcOk(url, body);
    });

  it("sampling appends to KV", async () => {
    const kv = new MemKV();
    const calls: string[] = [];
    const log = await runSample({ WEATHER: kv }, upstream(calls), new Date("2026-12-10T12:00:00Z"));
    expect(log.actions[0]).toMatch(/sampled/);
    const s = await readSamples(kv, MON, MON + 7 * DAY);
    expect(s).toHaveLength(1);
    expect(s[0][1]).toBeCloseTo(10);
    expect(calls.some((c) => c.includes("buttondown"))).toBe(false);
  });

  it("weekly with modes off saves the report and sends nothing", async () => {
    const kv = new MemKV();
    for (const s of week()) await appendSample(kv, s);
    const calls: string[] = [];
    const log = await runWeekly({ WEATHER: kv, BUTTONDOWN_API_KEY: "k" }, upstream(calls), new Date("2026-12-14T13:07:00Z"));
    expect(log.actions).toEqual(["saved 2026-W50"]);
    expect((await listReports(kv))[0].week).toBe("2026-W50");
    expect(calls.some((c) => c.includes("buttondown") || c.includes("bsky"))).toBe(false);
  });

  it("weekly drafts the email and posts once, even if re-run", async () => {
    const kv = new MemKV();
    for (const s of week()) await appendSample(kv, s);
    const calls: string[] = [];
    const env = { WEATHER: kv, BUTTONDOWN_API_KEY: "k", EMAIL_MODE: "draft", SOCIAL_MODE: "send", BLUESKY_HANDLE: "ethfi.xyz", BLUESKY_APP_PASSWORD: "p" };
    const now = new Date("2026-12-14T13:07:00Z");
    const first = await runWeekly(env, upstream(calls), now);
    expect(first.actions).toEqual(["saved 2026-W50", "email drafted", "bluesky posted"]);
    const second = await runWeekly(env, upstream(calls), now);
    expect(second.actions).toEqual(["saved 2026-W50"]);
    expect(calls.filter((c) => c.includes("buttondown"))).toHaveLength(1);
  });
});
