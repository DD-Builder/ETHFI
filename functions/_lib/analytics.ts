/**
 * First-party, cookieless analytics on Cloudflare D1.
 *
 * Privacy model:
 * - No cookies or storage on visitors' devices.
 * - A visitor id is a hash of (daily random salt, IP, User-Agent, site). The salt
 *   rotates every UTC day and old salts are deleted, so ids can't be linked across days
 *   or reversed to an IP. Raw IPs and User-Agents are never stored.
 * - Location is what Cloudflare derives from the IP (country, region, city), with
 *   coordinates rounded to about 10 km.
 * - Browsers sending Global Privacy Control are not recorded.
 */
import { parseUa } from "../../src/lib/analytics/ua";
import { classify } from "../../src/lib/analytics/channel";

export interface AnalyticsEnv {
  DB?: D1Database;
}

const SESSION_GAP = 30 * 60 * 1000;
export const RETENTION_DAYS = 400;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS visits (
    sid TEXT PRIMARY KEY, vid TEXT NOT NULL, day TEXT NOT NULL,
    started INTEGER NOT NULL, last INTEGER NOT NULL,
    entry TEXT, exit TEXT, pages INTEGER NOT NULL DEFAULT 0, active_ms INTEGER NOT NULL DEFAULT 0, max_scroll INTEGER NOT NULL DEFAULT 0,
    channel TEXT, source TEXT, ref_host TEXT, ref_path TEXT,
    utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_term TEXT, utm_content TEXT,
    country TEXT, region TEXT, city TEXT, continent TEXT, lat REAL, lon REAL, tz TEXT, colo TEXT, asorg TEXT,
    device TEXT, browser TEXT, os TEXT, screen TEXT, vw INTEGER, lang TEXT, theme TEXT,
    aff_clicks INTEGER NOT NULL DEFAULT 0, out_clicks INTEGER NOT NULL DEFAULT 0, events INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS visits_started ON visits(started)`,
  `CREATE INDEX IF NOT EXISTS visits_vid ON visits(vid, last)`,
  `CREATE TABLE IF NOT EXISTS views (
    id INTEGER PRIMARY KEY AUTOINCREMENT, sid TEXT NOT NULL, ts INTEGER NOT NULL, seq INTEGER NOT NULL,
    path TEXT NOT NULL, title TEXT, prev TEXT, next TEXT,
    active_ms INTEGER NOT NULL DEFAULT 0, scroll INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS views_ts ON views(ts)`,
  `CREATE INDEX IF NOT EXISTS views_sid ON views(sid, seq)`,
  `CREATE TABLE IF NOT EXISTS clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT, sid TEXT NOT NULL, view_id INTEGER, ts INTEGER NOT NULL, path TEXT NOT NULL,
    kind TEXT NOT NULL, target TEXT, place TEXT, label TEXT, x INTEGER, y INTEGER, h INTEGER, vw INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS clicks_ts ON clicks(ts)`,
  `CREATE INDEX IF NOT EXISTS clicks_path ON clicks(path, ts)`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, sid TEXT NOT NULL, ts INTEGER NOT NULL, path TEXT, name TEXT NOT NULL, value TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS events_ts ON events(ts)`,
  `CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS throttle (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)`,
];

let ready: Promise<unknown> | null = null;
export function ensureSchema(db: D1Database): Promise<unknown> {
  ready ??= db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => { ready = null; throw e; });
  return ready;
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function sha256(s: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}
export const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Today's salt, created on first use. Older salts are deleted so old ids can't be recomputed. */
async function saltFor(db: D1Database, day: string): Promise<string> {
  const row = await db.prepare("SELECT salt FROM salts WHERE day = ?").bind(day).first<{ salt: string }>();
  if (row) return row.salt;
  const fresh = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO salts (day, salt) VALUES (?, ?)").bind(day, fresh),
    db.prepare("DELETE FROM salts WHERE day < ?").bind(day),
  ]);
  const again = await db.prepare("SELECT salt FROM salts WHERE day = ?").bind(day).first<{ salt: string }>();
  return again?.salt ?? fresh;
}

const str = (v: unknown, max: number): string | null => (typeof v === "string" && v ? v.slice(0, max) : null);
const int = (v: unknown, lo: number, hi: number): number | null => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : null;
};
/** Site paths only: strip query and hash, collapse .html and trailing slash. */
export function cleanPath(v: unknown): string | null {
  if (typeof v !== "string" || !v.startsWith("/")) return null;
  const p = v.split(/[?#]/)[0].replace(/\.html$/, "").replace(/\/index$/, "/").replace(/(.)\/$/, "$1");
  return /^[\w\-./~%]{1,200}$/.test(p) ? p : null;
}
function screenBucket(w: number | null, h: number | null): string | null {
  if (!w || !h) return null;
  const r = (n: number) => Math.round(n / 10) * 10;
  return `${r(w)}×${r(h)}`;
}

export interface Ctx { db: D1Database; req: Request; now: number }

export async function visitorId(ctx: Ctx): Promise<string> {
  const day = utcDay(ctx.now);
  const salt = await saltFor(ctx.db, day);
  const ip = ctx.req.headers.get("cf-connecting-ip") ?? ctx.req.headers.get("x-forwarded-for") ?? "0.0.0.0";
  const ua = ctx.req.headers.get("user-agent") ?? "";
  return (await sha256(`${salt}|${ip}|${ua}|${new URL(ctx.req.url).host}`)).slice(0, 20);
}

/** Should this request be ignored entirely? */
export function skip(req: Request): string | null {
  if (req.headers.get("sec-gpc") === "1") return "gpc";
  if (/(^|;\s*)ethfi_admin=/.test(req.headers.get("cookie") ?? "")) return "admin";
  if (parseUa(req.headers.get("user-agent")).bot) return "bot";
  return null;
}

type Body = Record<string, any>;

export async function pageview(ctx: Ctx, b: Body): Promise<{ v: number } | null> {
  const { db, req, now } = ctx;
  const path = cleanPath(b.p);
  if (!path) return null;
  const vid = await visitorId(ctx);
  const recent = await db
    .prepare("SELECT sid, pages FROM visits WHERE vid = ? AND last > ? ORDER BY last DESC LIMIT 1")
    .bind(vid, now - SESSION_GAP)
    .first<{ sid: string; pages: number }>();
  const title = str(b.ti, 140);
  if (recent) {
    const prev = await db.prepare("SELECT id, path FROM views WHERE sid = ? ORDER BY seq DESC LIMIT 1").bind(recent.sid).first<{ id: number; path: string }>();
    // A reload of the same page isn't a new step in the journey.
    if (prev && prev.path === path && b.nav === "reload") {
      await db.prepare("UPDATE visits SET last = ? WHERE sid = ?").bind(now, recent.sid).run();
      return { v: prev.id };
    }
    const seq = recent.pages + 1;
    const [ins] = await db.batch([
      db.prepare("INSERT INTO views (sid, ts, seq, path, title, prev) VALUES (?, ?, ?, ?, ?, ?) RETURNING id").bind(recent.sid, now, seq, path, title, prev?.path ?? null),
      db.prepare("UPDATE views SET next = ? WHERE id = ?").bind(path, prev?.id ?? -1),
      db.prepare("UPDATE visits SET last = ?, exit = ?, pages = ? WHERE sid = ?").bind(now, path, seq, recent.sid),
    ]);
    return { v: (ins.results[0] as { id: number }).id };
  }

  const cf = ((req as any).cf ?? {}) as Record<string, any>;
  const ua = parseUa(req.headers.get("user-agent"));
  const host = new URL(req.url).host;
  const u = (b.u ?? {}) as Body;
  const src = classify(str(b.r, 500), host, { source: str(u.s, 60) ?? undefined, medium: str(u.m, 60) ?? undefined });
  const round = (n: unknown) => (typeof n === "string" || typeof n === "number") && Number.isFinite(Number(n)) ? Math.round(Number(n) * 10) / 10 : null;
  const sid = hex(crypto.getRandomValues(new Uint8Array(10)).buffer);
  const [ins] = await db.batch([
    db.prepare("INSERT INTO views (sid, ts, seq, path, title) VALUES (?, ?, 1, ?, ?) RETURNING id").bind(sid, now, path, title),
    db.prepare(`INSERT INTO visits (sid, vid, day, started, last, entry, exit, pages, channel, source, ref_host, ref_path,
        utm_source, utm_medium, utm_campaign, utm_term, utm_content, country, region, city, continent, lat, lon, tz, colo, asorg,
        device, browser, os, screen, vw, lang, theme)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
      sid, vid, utcDay(now), now, now, path, path, src.channel === "internal" ? "direct" : src.channel, src.channel === "internal" ? "Direct" : src.source,
      src.refHost || null, src.refPath || null,
      str(u.s, 60), str(u.m, 60), str(u.c, 80), str(u.t, 80), str(u.n, 80),
      str(cf.country, 2), str(cf.region, 60), str(cf.city, 60), str(cf.continent, 2), round(cf.latitude), round(cf.longitude),
      str(b.z, 40) ?? str(cf.timezone, 40), str(cf.colo, 4), str(cf.asOrganization, 60),
      ua.device, ua.browser, ua.os, screenBucket(int(b.sw, 0, 10000), int(b.sh, 0, 10000)), int(b.vw, 0, 10000),
      str(b.l, 12), b.th === "dark" ? "dark" : b.th === "light" ? "light" : null,
    ),
  ]);
  // Housekeeping now and then: keep about 13 months.
  if (Math.random() < 0.002) await prune(db, now);
  return { v: (ins.results[0] as { id: number }).id };
}

export async function prune(db: D1Database, now: number) {
  const cut = now - RETENTION_DAYS * 86_400_000;
  await db.batch([
    db.prepare("DELETE FROM views WHERE ts < ?").bind(cut),
    db.prepare("DELETE FROM clicks WHERE ts < ?").bind(cut),
    db.prepare("DELETE FROM events WHERE ts < ?").bind(cut),
    db.prepare("DELETE FROM visits WHERE started < ?").bind(cut),
    db.prepare("DELETE FROM throttle WHERE until < ?").bind(now),
  ]);
}

/** The visit a view belongs to, but only if it belongs to this visitor. */
async function ownView(ctx: Ctx, v: unknown): Promise<{ id: number; sid: string; path: string } | null> {
  const id = int(v, 1, Number.MAX_SAFE_INTEGER);
  if (!id) return null;
  const vid = await visitorId(ctx);
  return ctx.db
    .prepare("SELECT views.id, views.sid, views.path FROM views JOIN visits ON visits.sid = views.sid WHERE views.id = ? AND visits.vid = ?")
    .bind(id, vid)
    .first();
}

export async function engagement(ctx: Ctx, b: Body) {
  const v = await ownView(ctx, b.v);
  if (!v) return;
  const a = int(b.a, 0, 6 * 3600_000) ?? 0;
  const s = int(b.s, 0, 100) ?? 0;
  const { db } = ctx;
  await db.batch([
    db.prepare("UPDATE views SET active_ms = MAX(active_ms, ?), scroll = MAX(scroll, ?) WHERE id = ?").bind(a, s, v.id),
    db.prepare(`UPDATE visits SET last = MAX(last, ?),
        active_ms = (SELECT COALESCE(SUM(active_ms), 0) FROM views WHERE sid = ?),
        max_scroll = MAX(max_scroll, ?) WHERE sid = ?`).bind(ctx.now, v.sid, s, v.sid),
  ]);
}

const KINDS = new Set(["aff", "out", "in", "el"]);
export async function click(ctx: Ctx, b: Body) {
  const v = await ownView(ctx, b.v);
  if (!v || !KINDS.has(b.k)) return;
  const { db } = ctx;
  const target = b.k === "in" ? cleanPath(b.tg) : str(b.tg, 80);
  const stmts = [
    db.prepare("INSERT INTO clicks (sid, view_id, ts, path, kind, target, place, label, x, y, h, vw) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(
      v.sid, v.id, ctx.now, v.path, b.k, target, str(b.pl, 40), str(b.lb, 80), int(b.x, 0, 1000), int(b.y, 0, 200_000), int(b.h, 0, 200_000), int(b.w, 0, 10_000),
    ),
  ];
  if (b.k === "aff") stmts.push(db.prepare("UPDATE visits SET aff_clicks = aff_clicks + 1, last = MAX(last, ?) WHERE sid = ?").bind(ctx.now, v.sid));
  if (b.k === "out") stmts.push(db.prepare("UPDATE visits SET out_clicks = out_clicks + 1, last = MAX(last, ?) WHERE sid = ?").bind(ctx.now, v.sid));
  await db.batch(stmts);
}

export async function event(ctx: Ctx, b: Body) {
  const v = await ownView(ctx, b.v);
  const name = str(b.n, 40);
  if (!v || !name || !/^[\w\-:.]+$/.test(name)) return;
  const { db } = ctx;
  await db.batch([
    db.prepare("INSERT INTO events (sid, ts, path, name, value) VALUES (?, ?, ?, ?, ?)").bind(v.sid, ctx.now, v.path, name, str(b.val, 80)),
    db.prepare("UPDATE visits SET events = events + 1 WHERE sid = ?").bind(v.sid),
  ]);
}
