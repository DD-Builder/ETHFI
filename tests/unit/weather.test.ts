import { describe, it, expect } from "vitest";
import { isoWeek, previousWeek, summarize, postText, emailMarkdown, shouldAlert, reportHtml, headlineFor, DAY, type Sample } from "../../src/lib/weather";
import { appendSample, readSamples, listReports, type KV } from "../../src/lib/weatherStore";
import { linkFacet, parseEmailMode } from "../../src/lib/deliver";
import { runSample, runWeekly, guideFor } from "../../src/lib/weatherJobs";
import { fakeFetch, rpcOk } from "./helpers";
import { sumPendingDeposits, getBeacon, queueDays, beaconTiming } from "../../src/lib/beacon";
beaconTiming.gapMs = 0;
beaconTiming.retryMs = 0;
import { readBeacon } from "../../src/lib/weatherStore";
import type { BeaconSample } from "../../src/lib/weather";

/** Minimal Beacon API responses (shapes match a real node, checked 2026-12-10). */
function beaconOk(url: string) {
  if (url.endsWith("/finality_checkpoints")) return { data: { finalized: { epoch: "495031" } } };
  if (url.endsWith("/headers/head")) return { data: { header: { message: { slot: String(495033 * 32 + 5) } } } };
  if (url.endsWith("/config/spec")) return { data: { MAX_PER_EPOCH_ACTIVATION_EXIT_CHURN_LIMIT: "256000000000" } };
  if (url.endsWith("/pending_deposits")) return { version: "fulu", data: [{ amount: "32000000000" }, { amount: "1000000000000" }] };
  throw new Error("unexpected " + url);
}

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
  it("adds a DeFi lending line when rates are known", () => {
    const rates = [
      { id: "aave-usdc", asset: "USDC", group: "stable", protocol: "Aave", url: "", earn: 3.3, rewards: null, borrow: 4.4, suppliedUsd: 1e9, borrowedUsd: 8e8, maxLtv: null },
      { id: "aave-eth", asset: "ETH", group: "eth", protocol: "Aave", url: "", earn: 1.4, rewards: null, borrow: 1.9, suppliedUsd: 1e9, borrowedUsd: 8e8, maxLtv: 0.8 },
    ] as const;
    const r = summarize(week(), range, { rates: rates as any })!;
    expect(r.lending).toEqual({ stableEarn: { lo: 3.3, hi: 3.3 }, stableBorrow: { lo: 4.4, hi: 4.4 }, ethBorrow: { lo: 1.9, hi: 1.9 } });
    expect(emailMarkdown(r)).toContain("Lend stablecoins: 3.3%");
    expect(emailMarkdown(r)).toContain("ethfi.xyz/rates");
    expect(reportHtml(r)).toContain('href="/rates"');
    expect(summarize(week(), range, {})!.lending).toBeUndefined();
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
      if (url.includes("beacon-api")) return beaconOk(url);
      return rpcOk(url, body);
    });

  it("sampling appends to KV", async () => {
    const kv = new MemKV();
    const calls: string[] = [];
    const log = await runSample({ WEATHER: kv }, upstream(calls), new Date("2026-12-10T12:00:00Z"));
    expect(log.actions.some((a) => /sampled/.test(a))).toBe(true);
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

describe("beacon chain", () => {
  it("sums pending deposits without full parsing", () => {
    expect(sumPendingDeposits('{"data":[{"pubkey":"0x1","amount":"32000000000"},{"amount": "1500000000"}]}')).toEqual({ eth: 33.5, count: 2 });
    expect(sumPendingDeposits('{"data":[]}')).toEqual({ eth: 0, count: 0 });
    expect(() => sumPendingDeposits("<html>")).toThrow();
  });
  it("reads finality lag, queue and churn from the public Beacon API", async () => {
    const b = await getBeacon(fakeFetch((url) => beaconOk(url)));
    expect(b.status).toBe("ok");
    if (b.status !== "ok") return;
    expect(b.data.finalityLag).toBe(2);
    expect(b.data.entryQueueEth).toBe(1032);
    expect(b.data.entryQueueCount).toBe(2);
    expect(b.data.churnEthPerEpoch).toBe(256);
  });
  it("is unavailable when the node fails", async () => {
    expect((await getBeacon(fakeFetch(() => new Response("no", { status: 503 })))).status).toBe("unavailable");
  });
  it("estimates queue days at the maximum pace", () => {
    expect(queueDays(256 * 225, 256)).toBeCloseTo(1, 5); // 225 epochs × 6.4 min = 1 day
    expect(queueDays(100, 0)).toBeNull();
  });
  it("samples the beacon chain once an hour", async () => {
    const kv = new MemKV();
    const f = fakeFetch((url, body) => (url.includes("beacon-api") ? beaconOk(url) : url.includes("coingecko") ? { ethereum: { usd: 3000 } } : rpcOk(url, body)));
    await runSample({ WEATHER: kv }, f, new Date((MON + 3600 + 60) * 1000)); // first run this hour: reads
    await runSample({ WEATHER: kv }, f, new Date((MON + 3600 + 30 * 60) * 1000)); // already have one: skips
    const bs = await readBeacon(kv, MON, MON + DAY);
    expect(bs).toHaveLength(1);
    expect(bs[0].slice(1)).toEqual([2, 1032, 2, 256]);
  });
  it("retries later in the hour when the beacon node fails, and records why", async () => {
    const kv = new MemKV();
    let up = false;
    const f = fakeFetch((url, body) => (url.includes("beacon-api") ? (up ? beaconOk(url) : new Response("busy", { status: 429 })) : url.includes("coingecko") ? { ethereum: { usd: 3000 } } : rpcOk(url, body)));
    await runSample({ WEATHER: kv }, f, new Date((MON + 7200 + 60) * 1000));
    expect(await readBeacon(kv, MON, MON + DAY)).toHaveLength(0);
    expect(kv.m.get("flag:beaconError")).toContain("HTTP 429");
    up = true;
    await runSample({ WEATHER: kv }, f, new Date((MON + 7200 + 15 * 60) * 1000));
    expect(await readBeacon(kv, MON, MON + DAY)).toHaveLength(1);
  });
  it("adds blobs, finality and the entry queue to the weekly report", () => {
    const samples = week().map((s, i): Sample => [s[0], s[1], s[2], s[3], i % 7]);
    const beacon: BeaconSample[] = [];
    for (let t = MON; t < MON + 7 * DAY; t += 3600) beacon.push([t, t === MON + 50 * 3600 ? 6 : 2, 400000 - (t - MON) / 3600 * 100, 4000, 256]);
    const r = summarize(samples, previousWeek(new Date((MON + 7 * DAY + 100) * 1000)), { beacon })!;
    expect(r.blobs!.max).toBe(6);
    expect(r.blobs!.avg).toBeGreaterThan(2.9);
    expect(r.beacon!.checks).toBe(168);
    expect(r.beacon!.delayed).toBe(1);
    expect(r.beacon!.worstLag).toBe(6);
    expect(r.beacon!.queueStartEth).toBe(400000);
    const md = emailMarkdown(r);
    expect(md).toContain("blobs on average (busiest block: 6)");
    expect(md).toContain("Finality: delayed in 1 of 168 hourly checks (at worst 6 epochs behind)");
    expect(md).toMatch(/Staking entry queue: about 383,300 ETH waiting \(400,000 at the start\), roughly 7 days/);
    expect(postText(r).length).toBeLessThanOrEqual(280);
  });
  it("keeps old reports (no blobs or beacon) rendering", () => {
    const r = summarize(week(), previousWeek(new Date((MON + 7 * DAY + 100) * 1000)))!;
    expect(r.blobs).toBeNull();
    expect(r.beacon).toBeNull();
    expect(reportHtml(r)).not.toContain("Finality");
  });
  it("labels the in-progress week", () => {
    const r = summarize(week(), { id: "2026-W50", start: new Date(MON * 1000), end: new Date((MON + 7 * DAY) * 1000) }, { partial: true })!;
    expect(reportHtml(r)).toContain("This week so far");
  });
});
