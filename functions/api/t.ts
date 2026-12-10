import { click, engagement, ensureSchema, event, pageview, skip, type AnalyticsEnv } from "../_lib/analytics";

const none = (status = 204) => new Response(null, { status, headers: { "cache-control": "no-store" } });

/** Receives first-party analytics beacons from our own pages. Always answers quickly; never errors to the page. */
export const onRequestPost: PagesFunction<AnalyticsEnv> = async ({ request, env, waitUntil }) => {
  const origin = request.headers.get("origin");
  const host = new URL(request.url).host;
  if (origin && (() => { try { return new URL(origin).host !== host; } catch { return true; } })()) return none(403);
  if (!env.DB || skip(request)) return none();
  const text = await request.text();
  if (text.length > 4096) return none(413);
  let b: Record<string, any>;
  try { b = JSON.parse(text); } catch { return none(400); }
  if (!b || typeof b !== "object") return none(400);
  const ctx = { db: env.DB, req: request, now: Date.now() };
  try {
    await ensureSchema(env.DB);
    if (b.t === "pv") {
      const r = await pageview(ctx, b);
      return new Response(JSON.stringify(r ?? {}), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    const job = b.t === "eng" ? engagement(ctx, b) : b.t === "c" ? click(ctx, b) : b.t === "ev" ? event(ctx, b) : null;
    if (job) waitUntil(job.catch(() => {}));
    return none();
  } catch {
    return none();
  }
};
