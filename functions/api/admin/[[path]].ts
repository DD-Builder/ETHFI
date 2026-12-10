import { ensureSchema, sha256, utcDay } from "../../_lib/analytics";
import { clearCookie, configured, isAdmin, makeCookie, safeEqual, throttle, type AdminEnv } from "../../_lib/admin";
import { clickmap, dashboard, exportCsv, live, parseRange, visit, visits } from "../../_lib/adminQueries";

const HDR = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...HDR, ...extra } });

function sameOrigin(req: Request): boolean {
  const o = req.headers.get("origin");
  if (!o) return req.method === "GET";
  try { return new URL(o).host === new URL(req.url).host; } catch { return false; }
}

export const onRequest: PagesFunction<AdminEnv> = async ({ request, env, params }) => {
  const route = ([] as string[]).concat((params.path as string[] | string | undefined) ?? []).join("/");
  const url = new URL(request.url);
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  if (env.DB) await ensureSchema(env.DB).catch(() => {});

  if (route === "login" && request.method === "POST") {
    if (!configured(env)) return json({ error: "not-configured" }, 503);
    const ip = request.headers.get("cf-connecting-ip") ?? "local";
    const key = `login:${(await sha256(`${utcDay(Date.now())}|${ip}`)).slice(0, 24)}`;
    if (!(await throttle(env.DB, key, 8, 15 * 60_000))) return json({ error: "too-many-attempts" }, 429);
    let pw = "";
    try { pw = String(((await request.json()) as { password?: unknown }).password ?? ""); } catch { /* empty */ }
    if (!pw || !(await safeEqual(pw, env.ADMIN_PASSWORD!))) {
      await new Promise((r) => setTimeout(r, 400));
      return json({ error: "wrong-password" }, 401);
    }
    return json({ ok: true }, 200, { "set-cookie": await makeCookie(env) });
  }
  if (route === "logout" && request.method === "POST") return json({ ok: true }, 200, { "set-cookie": clearCookie });
  if (route === "me") return json({ configured: configured(env), db: !!env.DB, admin: await isAdmin(request, env) });

  if (!(await isAdmin(request, env))) return json({ error: "unauthorized" }, 401);
  if (request.method !== "GET") return json({ error: "method" }, 405);
  if (!env.DB) return json({ error: "no-database" }, 503);
  const r = parseRange(url);
  switch (route) {
    case "data": return json(await dashboard(env.DB, r));
    case "live": return json(await live(env.DB));
    case "visits": return json(await visits(env.DB, r, url));
    case "visit": {
      const v = await visit(env.DB, (url.searchParams.get("sid") ?? "").slice(0, 40));
      return v ? json(v) : json({ error: "not-found" }, 404);
    }
    case "clicks": return json(await clickmap(env.DB, r, url.searchParams.get("path") ?? "/", url.searchParams.get("device") ?? "all"));
    case "export": {
      const t = url.searchParams.get("table") ?? "visits";
      const csv = await exportCsv(env.DB, r, t);
      if (csv === null) return json({ error: "unknown-table" }, 400);
      return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="ethfi-${t}-${utcDay(r.from)}-to-${utcDay(r.to)}.csv"`, ...HDR } });
    }
  }
  return json({ error: "not-found" }, 404);
};
