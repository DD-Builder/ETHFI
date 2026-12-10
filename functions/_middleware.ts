import { chainData, priceData, yieldsData } from "./_lib/data";
import { liveValues, embedJson } from "../src/lib/liveValues";
import { costRows, ratesMini, yieldRows } from "../src/lib/render";
import { verdict } from "../src/lib/gas";
import type { Result } from "../src/lib/types";
import { listReports, readBeacon, readSamples, type KV } from "../src/lib/weatherStore";
import { DAY, isoWeek, reportHtml, summarize, type Report } from "../src/lib/weather";
import { queueHistoryRows, queueValues } from "../src/lib/stakingQueue";
import { collectingHtml, gasHistory, queueHistoryHtml } from "../src/lib/history";

/** Pages whose HTML gets live numbers written in at the edge, so crawlers and link previews see them. */
const LIVE = new Set(["/", "/index", "/gas", "/yields", "/embed/gas", "/staking-tokens"]);
const WITH_YIELDS = new Set(["/", "/index", "/yields", "/staking-tokens"]);

const within = <T,>(p: Promise<T>, ms: number): Promise<T | null> =>
  Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]).catch(() => null);

/** The last day of 15-minute gas samples, for the /gas chart (null without KV or on timeout). */
async function lastDay(kv: KV | undefined) {
  if (!kv) return null;
  const now = Math.floor(Date.now() / 1000);
  const s = await within(readSamples(kv, now - DAY, now), 800);
  return s ? gasHistory(s, now) : null;
}

export const onRequest: PagesFunction<{ WEATHER?: KV }> = async (ctx) => {
  const res = await ctx.next();
  const url = new URL(ctx.request.url);
  const path = url.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  if (path === "/weather" && ctx.request.method === "GET" && ctx.env.WEATHER) return withWeather(res, ctx.env.WEATHER);
  if (path === "/staking-queue" && ctx.request.method === "GET" && ctx.env.WEATHER) return withQueue(res, ctx.env.WEATHER);
  if (ctx.request.method !== "GET" || !LIVE.has(path)) return res;
  if (!(res.headers.get("content-type") || "").includes("text/html")) return res;

  try {
    const [chain, price, yields, hist] = await Promise.all([
      within(chainData(), 1500),
      within(priceData(), 1500),
      WITH_YIELDS.has(path) ? within(yieldsData(), 1500) : Promise.resolve(null),
      path === "/gas" ? lastDay(ctx.env.WEATHER) : Promise.resolve(null),
    ]);
    const vals = liveValues(chain, price);
    const c = chain?.status === "ok" ? chain.data : null;
    const p = price?.status === "ok" ? price.data : null;
    const y = (yields as Result<any> | null)?.status === "ok" ? (yields as any).data : null;

    let rw = new HTMLRewriter()
      .on("script#live-data", { element: (el) => { el.setInnerContent(embedJson({ chain, price }), { html: true }); } })
      .on("[data-live]", {
        element(el) {
          const k = el.getAttribute("data-live") || "";
          if (k === "verdict-level") {
            if (c) el.setAttribute("class", "lv-" + verdict(c.baseFeeGwei, c.gasUsedRatio).level);
            return;
          }
          if (k in vals) el.setInnerContent(vals[k]);
        },
      });
    if (c && p) rw = rw.on('[data-live-html="costs"]', { element: (el) => { el.setInnerContent(costRows(c.baseFeeGwei, p.usd), { html: true }); } });
    if (hist) {
      rw = rw
        .on("#spark", { element: (el) => { el.setAttribute("data-series", JSON.stringify(hist.series)); } })
        .on("#spark-p", { element: (el) => { el.setAttribute("d", hist.d); } })
        .on("#spark-wait", { element: (el) => { el.remove(); } })
        .on('[data-hist="label"]', { element: (el) => { el.setInnerContent(hist.label); } })
        .on('[data-hist="range"]', { element: (el) => { el.setInnerContent(hist.range); } });
    }
    if (y) rw = rw.on('[data-live-html="rates-mini"]', { element: (el) => { el.setInnerContent(ratesMini(y), { html: true }); } });
    if (y) rw = rw.on('[data-live-html="yields"]', { element: (el) => { el.setInnerContent(yieldRows(y, 1, p?.usd ?? null), { html: true }); } });

    const out = rw.transform(res);
    const h = new Headers(out.headers);
    h.set("cache-control", "public, max-age=0, s-maxage=10");
    return new Response(out.body, { status: out.status, headers: h });
  } catch {
    return res;
  }
};

/** The current week, summarized from samples so far (null until there are a few hours of data). */
async function thisWeek(kv: KV, now = new Date()): Promise<Report | null> {
  const { id, monday } = isoWeek(now);
  const s0 = monday.getTime() / 1000, s1 = s0 + 7 * DAY;
  const [samples, beacon] = await Promise.all([readSamples(kv, s0, s1), readBeacon(kv, s0, s1)]);
  return summarize(samples, { id, start: monday, end: new Date(s1 * 1000) }, { beacon, partial: true, now });
}

async function weekSoFar(kv: KV, now = new Date()) {
  const { monday } = isoWeek(now);
  const s0 = monday.getTime() / 1000, s1 = s0 + 7 * DAY;
  const [samples, beacon] = await Promise.all([readSamples(kv, s0, s1), readBeacon(kv, s0, s1)]);
  return { samples, beacon };
}

/** /weather: this week so far, then past reports (no client JS needed). */
async function withWeather(res: Response, kv: KV): Promise<Response> {
  try {
    const got = await within(Promise.all([thisWeek(kv), listReports(kv, 12), weekSoFar(kv)]), 2000);
    if (!got) return res;
    const reports = [...(got[0] ? [got[0]] : []), ...got[1]];
    const html = (got[0] ? "" : collectingHtml(got[2].samples, got[2].beacon)) + reports.map(reportHtml).join("");
    const out = new HTMLRewriter().on('[data-live-html="weather"]', { element: (el) => { el.setInnerContent(html, { html: true }); } }).transform(res);
    const h = new Headers(out.headers);
    h.set("cache-control", "public, max-age=0, s-maxage=300");
    return new Response(out.body, { status: out.status, headers: h });
  } catch {
    return res;
  }
}

/** /staking-queue: the latest hourly beacon reading and a daily history, written into the HTML. */
async function withQueue(res: Response, kv: KV): Promise<Response> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const samples = await within(readBeacon(kv, now - 15 * DAY, now), 2000);
    if (!samples?.length) return res;
    const vals = queueValues(samples, now);
    const days = new Set(samples.map((s) => new Date(s[0] * 1000).toISOString().slice(0, 10)));
    const rows = queueHistoryHtml(queueHistoryRows(samples), days.size, "December 10, 2026");
    let rw = new HTMLRewriter();
    if (vals) rw = rw
      .on("[data-live]", { element(el) { const k = el.getAttribute("data-live") || ""; if (k in vals) el.setInnerContent(vals[k]); } })
      .on('[data-live-style="q-pct"]', { element(el) { el.setAttribute("style", `width:${vals["q-pct"]}%`); } });
    if (rows) rw = rw.on('[data-live-html="queue-history"]', { element: (el) => { el.setInnerContent(rows, { html: true }); } });
    const out = rw.transform(res);
    const h = new Headers(out.headers);
    h.set("cache-control", "public, max-age=0, s-maxage=300");
    return new Response(out.body, { status: out.status, headers: h });
  } catch {
    return res;
  }
}
