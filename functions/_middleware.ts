import { chainData, priceData, yieldsData } from "./_lib/data";
import { liveValues, embedJson } from "../src/lib/liveValues";
import { costRows, yieldRows } from "../src/lib/render";
import { verdict } from "../src/lib/gas";
import type { Result } from "../src/lib/types";
import { listReports, type KV } from "../src/lib/weatherStore";
import { reportHtml } from "../src/lib/weather";

/** Pages whose HTML gets live numbers written in at the edge, so crawlers and link previews see them. */
const LIVE = new Set(["/", "/index", "/gas", "/yields", "/embed/gas"]);
const WITH_YIELDS = new Set(["/", "/index", "/yields"]);

const within = <T,>(p: Promise<T>, ms: number): Promise<T | null> =>
  Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]).catch(() => null);

export const onRequest: PagesFunction<{ WEATHER?: KV }> = async (ctx) => {
  const res = await ctx.next();
  const url = new URL(ctx.request.url);
  const path = url.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  if (path === "/weather" && ctx.request.method === "GET" && ctx.env.WEATHER) return withWeather(res, ctx.env.WEATHER);
  if (ctx.request.method !== "GET" || !LIVE.has(path)) return res;
  if (!(res.headers.get("content-type") || "").includes("text/html")) return res;

  try {
    const [chain, price, yields] = await Promise.all([
      within(chainData(), 1500),
      within(priceData(), 1500),
      WITH_YIELDS.has(path) ? within(yieldsData(), 1500) : Promise.resolve(null),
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
    if (y) rw = rw.on('[data-live-html="yields"]', { element: (el) => { el.setInnerContent(yieldRows(y, 1, p?.usd ?? null), { html: true }); } });

    const out = rw.transform(res);
    const h = new Headers(out.headers);
    h.set("cache-control", "public, max-age=0, s-maxage=10");
    return new Response(out.body, { status: out.status, headers: h });
  } catch {
    return res;
  }
};

/** /weather: write the latest reports into the page (no client JS needed). */
async function withWeather(res: Response, kv: KV): Promise<Response> {
  try {
    const reports = await within(listReports(kv, 12), 1500);
    if (!reports || !reports.length) return res;
    const html = reports.map(reportHtml).join("");
    const out = new HTMLRewriter().on('[data-live-html="weather"]', { element: (el) => { el.setInnerContent(html, { html: true }); } }).transform(res);
    const h = new Headers(out.headers);
    h.set("cache-control", "public, max-age=0, s-maxage=300");
    return new Response(out.body, { status: out.status, headers: h });
  } catch {
    return res;
  }
}
