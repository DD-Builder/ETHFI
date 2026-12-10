/** Read-side SQL for the admin dashboard. Every query is scoped by a date range and optional visit filters. */
import { persona } from "../../src/lib/analytics/persona";

export interface Range {
  from: number;
  to: number;
  /** Minutes to add to UTC for hour/day buckets and the weekday heatmap. */
  off: number;
  filters: Partial<Record<FilterKey, string>>;
}
const FILTERS = { country: "v.country", channel: "v.channel", device: "v.device", source: "v.source", entry: "v.entry", browser: "v.browser", os: "v.os", campaign: "v.utm_campaign", city: "v.city" } as const;
export type FilterKey = keyof typeof FILTERS;

export function parseRange(u: URL): Range {
  const now = Date.now();
  const to = Number(u.searchParams.get("to")) || now;
  const from = Number(u.searchParams.get("from")) || to - 7 * 86_400_000;
  const off = Math.max(-840, Math.min(840, Number(u.searchParams.get("off")) || 0));
  const filters: Range["filters"] = {};
  for (const k of Object.keys(FILTERS) as FilterKey[]) {
    const v = u.searchParams.get(k);
    if (v) filters[k] = v.slice(0, 120);
  }
  return { from: Math.min(from, to), to, off, filters };
}

/** WHERE clause over visits `v`, and its parameters. */
function where(r: Range, from = r.from, to = r.to): [string, unknown[]] {
  const parts = ["v.started >= ? AND v.started < ?"];
  const args: unknown[] = [from, to];
  for (const [k, val] of Object.entries(r.filters)) {
    const col = FILTERS[k as FilterKey];
    if (!col) continue;
    if (val === "(none)") parts.push(`${col} IS NULL`);
    else { parts.push(`${col} = ?`); args.push(val); }
  }
  return [parts.join(" AND "), args];
}

type Row = Record<string, any>;

export async function dashboard(db: D1Database, r: Range) {
  const [W, A] = where(r);
  const span = r.to - r.from;
  const [Wp, Ap] = where(r, r.from - span, r.from);
  const bucket = span <= 2 * 86_400_000 ? 3_600_000 : 86_400_000;
  const offMs = r.off * 60_000;
  const B = (col: string) => `((${col} + ${offMs}) / ${bucket}) * ${bucket} - ${offMs}`;
  const q = (sql: string, args: unknown[] = A) => db.prepare(sql).bind(...args);
  const kpiSql = (w: string) => `SELECT COUNT(*) visits, COUNT(DISTINCT vid) visitors, COALESCE(SUM(pages),0) views,
      COALESCE(AVG(active_ms),0) avg_active, COALESCE(AVG(pages),0) avg_pages,
      COALESCE(SUM(CASE WHEN pages = 1 AND aff_clicks = 0 AND out_clicks = 0 AND events = 0 THEN 1 ELSE 0 END),0) bounces,
      COALESCE(SUM(aff_clicks),0) aff_clicks, COALESCE(SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END),0) converted,
      COALESCE(SUM(out_clicks),0) out_clicks, COALESCE(AVG(max_scroll),0) avg_scroll
    FROM visits v WHERE ${w}`;
  const top = (col: string, n = 20) =>
    q(`SELECT ${col} k, COUNT(*) visits, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} GROUP BY 1 ORDER BY visits DESC LIMIT ${n}`);
  const VJ = `JOIN visits v ON v.sid = x.sid`;

  const stmts = {
    kpi: q(kpiSql(W)),
    prev: q(kpiSql(Wp), Ap),
    series: q(`SELECT ${B("v.started")} t, COUNT(*) visits, COUNT(DISTINCT vid) visitors, SUM(pages) views, SUM(aff_clicks) aff, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} GROUP BY 1 ORDER BY 1`),
    pages: q(`SELECT x.path, MAX(x.title) title, COUNT(*) views, COUNT(DISTINCT x.sid) visits, AVG(x.active_ms) active, AVG(x.scroll) scroll,
        SUM(CASE WHEN x.seq = 1 THEN 1 ELSE 0 END) entries, SUM(CASE WHEN x.next IS NULL THEN 1 ELSE 0 END) exits
      FROM views x ${VJ} WHERE ${W} GROUP BY x.path ORDER BY views DESC LIMIT 200`),
    channels: top("v.channel", 12),
    sources: q(`SELECT v.source k, v.channel ch, COUNT(*) visits, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} GROUP BY 1, 2 ORDER BY visits DESC LIMIT 50`),
    referrers: q(`SELECT v.ref_host || COALESCE(v.ref_path, '') k, COUNT(*) visits, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} AND v.ref_host IS NOT NULL GROUP BY 1 ORDER BY visits DESC LIMIT 50`),
    campaigns: q(`SELECT COALESCE(v.utm_source,'—') src, COALESCE(v.utm_medium,'—') med, v.utm_campaign k, COUNT(*) visits, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} AND v.utm_campaign IS NOT NULL GROUP BY 1,2,3 ORDER BY visits DESC LIMIT 50`),
    entries: top("v.entry", 30),
    exits: top("v.exit", 30),
    countries: top("v.country", 250),
    regions: q(`SELECT v.country c, v.region k, COUNT(*) visits, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} AND v.region IS NOT NULL GROUP BY 1,2 ORDER BY visits DESC LIMIT 60`),
    cities: q(`SELECT v.country c, v.city k, AVG(v.lat) lat, AVG(v.lon) lon, COUNT(*) visits, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv, AVG(active_ms) active FROM visits v WHERE ${W} AND v.city IS NOT NULL GROUP BY 1,2 ORDER BY visits DESC LIMIT 100`),
    points: q(`SELECT v.lat, v.lon, COUNT(*) n, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv FROM visits v WHERE ${W} AND v.lat IS NOT NULL GROUP BY 1,2 ORDER BY n DESC LIMIT 3000`),
    continents: top("v.continent", 8),
    devices: top("v.device", 5),
    browsers: top("v.browser", 12),
    oses: top("v.os", 10),
    screens: top("v.screen", 20),
    langs: top("v.lang", 25),
    tzs: top("v.tz", 25),
    themes: top("v.theme", 3),
    orgs: top("v.asorg", 25),
    heat: q(`SELECT CAST(strftime('%w', (v.started + ${offMs}) / 1000, 'unixepoch') AS INTEGER) d, CAST(strftime('%H', (v.started + ${offMs}) / 1000, 'unixepoch') AS INTEGER) h, COUNT(*) n FROM visits v WHERE ${W} GROUP BY 1, 2`),
    flows: q(`SELECT x.seq s, x.path a,
        CASE WHEN x.next IS NOT NULL THEN x.next
             WHEN EXISTS (SELECT 1 FROM clicks c WHERE c.view_id = x.id AND c.kind = 'aff') THEN 'partner:' || (SELECT c.target FROM clicks c WHERE c.view_id = x.id AND c.kind = 'aff' ORDER BY c.ts LIMIT 1)
             WHEN EXISTS (SELECT 1 FROM clicks c WHERE c.view_id = x.id AND c.kind = 'out') THEN 'out:' || (SELECT c.target FROM clicks c WHERE c.view_id = x.id AND c.kind = 'out' ORDER BY c.ts DESC LIMIT 1)
             ELSE 'exit' END b,
        COUNT(*) n
      FROM views x ${VJ} WHERE ${W} AND x.seq <= 6 GROUP BY 1, 2, 3 ORDER BY n DESC LIMIT 600`),
    affByPartner: q(`SELECT c.target k, COUNT(*) clicks, COUNT(DISTINCT c.sid) visits FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'aff' GROUP BY 1 ORDER BY clicks DESC`),
    affByPlace: q(`SELECT c.place k, c.target p, COUNT(*) clicks FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'aff' GROUP BY 1, 2 ORDER BY clicks DESC LIMIT 200`),
    affByPage: q(`SELECT c.path k, c.target p, COUNT(*) clicks FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'aff' GROUP BY 1, 2 ORDER BY clicks DESC LIMIT 300`),
    affBySource: q(`SELECT v.channel ch, v.source k, c.target p, COUNT(*) clicks FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'aff' GROUP BY 1, 2, 3 ORDER BY clicks DESC LIMIT 200`),
    affSeries: q(`SELECT ${B("c.ts")} t, c.target p, COUNT(*) n FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'aff' GROUP BY 1, 2 ORDER BY 1`),
    affLabels: q(`SELECT c.label k, c.target p, c.place pl, COUNT(*) clicks FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'aff' GROUP BY 1, 2, 3 ORDER BY clicks DESC LIMIT 60`),
    affTiming: q(`SELECT (c.ts - v.started) ms, x.seq seq FROM clicks c JOIN visits v ON v.sid = c.sid JOIN views x ON x.id = c.view_id WHERE ${W} AND c.kind = 'aff' LIMIT 5000`),
    outbound: q(`SELECT c.target k, c.path pg, COUNT(*) clicks FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'out' GROUP BY 1, 2 ORDER BY clicks DESC LIMIT 100`),
    internal: q(`SELECT c.path a, c.target b, c.place pl, c.label lb, COUNT(*) clicks FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.kind = 'in' GROUP BY 1, 2, 3, 4 ORDER BY clicks DESC LIMIT 200`),
    events: q(`SELECT e.name n, e.value k, COUNT(*) c, COUNT(DISTINCT e.sid) visits FROM events e JOIN visits v ON v.sid = e.sid WHERE ${W} GROUP BY 1, 2 ORDER BY c DESC LIMIT 100`),
    activeDist: q(`SELECT CASE WHEN active_ms < 10000 THEN 0 WHEN active_ms < 30000 THEN 1 WHEN active_ms < 60000 THEN 2 WHEN active_ms < 180000 THEN 3 WHEN active_ms < 600000 THEN 4 ELSE 5 END b, COUNT(*) n, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv FROM visits v WHERE ${W} GROUP BY 1`),
    pagesDist: q(`SELECT CASE WHEN pages >= 10 THEN 10 WHEN pages >= 5 THEN 5 ELSE pages END b, COUNT(*) n, SUM(CASE WHEN aff_clicks > 0 THEN 1 ELSE 0 END) conv FROM visits v WHERE ${W} GROUP BY 1`),
    scrollDist: q(`SELECT (x.scroll / 25) * 25 b, COUNT(*) n FROM views x ${VJ} WHERE ${W} GROUP BY 1`),
    paths: q(`SELECT v.sid, v.active_ms a, v.aff_clicks ac, (SELECT GROUP_CONCAT(path, ' ') FROM (SELECT path FROM views WHERE sid = v.sid ORDER BY seq)) p,
        (SELECT GROUP_CONCAT(target, ' ') FROM clicks WHERE sid = v.sid AND kind = 'aff') f
      FROM visits v WHERE ${W} ORDER BY v.started DESC LIMIT 4000`),
  };
  const keys = Object.keys(stmts) as (keyof typeof stmts)[];
  const res = await db.batch(Object.values(stmts));
  const out: Record<string, Row[]> = {};
  keys.forEach((k, i) => (out[k] = (res[i].results ?? []) as Row[]));

  // Reader types and the click-paths that end at a partner.
  const personas = new Map<string, { visits: number; conv: number; active: number }>();
  const toPartner = new Map<string, number>();
  for (const v of out.paths) {
    const pages = (v.p ?? "").split(" ").filter(Boolean);
    const affs = (v.f ?? "").split(" ").filter(Boolean);
    const p = persona(pages, affs, v.a);
    const s = personas.get(p) ?? { visits: 0, conv: 0, active: 0 };
    s.visits++; s.active += v.a; if (v.ac > 0) s.conv++;
    personas.set(p, s);
    if (affs.length) {
      const key = [...pages.slice(0, 5), `partner:${affs[0]}`].join(" → ");
      toPartner.set(key, (toPartner.get(key) ?? 0) + 1);
    }
  }
  const { paths: _drop, ...rest } = out;
  return {
    range: { from: r.from, to: r.to, bucket, off: r.off, filters: r.filters },
    ...rest,
    kpi: out.kpi[0],
    prev: out.prev[0],
    personas: [...personas].map(([k, s]) => ({ k, visits: s.visits, conv: s.conv, active: s.active / s.visits })).sort((a, b) => b.visits - a.visits),
    toPartner: [...toPartner].map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n).slice(0, 25),
    sampled: out.paths.length,
  };
}

export async function live(db: D1Database, now = Date.now()) {
  const res = await db.batch([
    db.prepare("SELECT COUNT(*) n FROM visits WHERE last > ?").bind(now - 5 * 60_000),
    db.prepare(`SELECT x.ts, x.path, x.seq, v.sid, v.country, v.city, v.device, v.channel, v.source, v.lat, v.lon, v.aff_clicks
      FROM views x JOIN visits v ON v.sid = x.sid WHERE x.ts > ? ORDER BY x.ts DESC LIMIT 60`).bind(now - 30 * 60_000),
    db.prepare(`SELECT c.ts, c.path, c.target, c.place, v.country, v.city, v.device FROM clicks c JOIN visits v ON v.sid = c.sid WHERE c.kind = 'aff' AND c.ts > ? ORDER BY c.ts DESC LIMIT 20`).bind(now - 24 * 3600_000),
    db.prepare(`SELECT ((x.ts) / 60000) * 60000 t, COUNT(*) n FROM views x WHERE x.ts > ? GROUP BY 1 ORDER BY 1`).bind(now - 60 * 60_000),
  ]);
  return { now, active: (res[0].results[0] as Row).n, feed: res[1].results, aff: res[2].results, minutes: res[3].results };
}

export async function visits(db: D1Database, r: Range, u: URL) {
  const [W, A] = where(r);
  const limit = Math.min(200, Number(u.searchParams.get("limit")) || 50);
  const offset = Math.max(0, Number(u.searchParams.get("offset")) || 0);
  const conv = u.searchParams.get("converted") === "1" ? " AND v.aff_clicks > 0" : "";
  const qtext = u.searchParams.get("q");
  const search = qtext ? " AND EXISTS (SELECT 1 FROM views s WHERE s.sid = v.sid AND s.path LIKE ?)" : "";
  const args = [...A, ...(qtext ? [`%${qtext.slice(0, 80)}%`] : [])];
  const sort = ({ active: "v.active_ms DESC", pages: "v.pages DESC", aff: "v.aff_clicks DESC, v.started DESC" } as Record<string, string>)[u.searchParams.get("sort") ?? ""] ?? "v.started DESC";
  const [rows, total] = await db.batch([
    db.prepare(`SELECT v.*, substr(v.vid, 1, 6) visitor,
        (SELECT GROUP_CONCAT(path, ' ') FROM (SELECT path FROM views WHERE sid = v.sid ORDER BY seq)) paths,
        (SELECT GROUP_CONCAT(target, ' ') FROM clicks WHERE sid = v.sid AND kind = 'aff') affs,
        (SELECT COUNT(*) FROM visits v3 WHERE v3.vid = v.vid) same_day
      FROM visits v WHERE ${W}${conv}${search} ORDER BY ${sort} LIMIT ${limit} OFFSET ${offset}`).bind(...args),
    db.prepare(`SELECT COUNT(*) n FROM visits v WHERE ${W}${conv}${search}`).bind(...args),
  ]);
  return {
    total: (total.results[0] as Row).n,
    rows: (rows.results as Row[]).map(({ vid: _v, ...v }) => {
      const p = (v.paths ?? "").split(" ").filter(Boolean);
      const f = (v.affs ?? "").split(" ").filter(Boolean);
      return { ...v, paths: p, affs: f, persona: persona(p, f, v.active_ms) };
    }),
  };
}

export async function visit(db: D1Database, sid: string) {
  const [v, views, clicks, events] = await db.batch([
    db.prepare("SELECT *, substr(vid, 1, 6) visitor FROM visits WHERE sid = ?").bind(sid),
    db.prepare("SELECT id, ts, seq, path, title, prev, next, active_ms, scroll FROM views WHERE sid = ? ORDER BY seq").bind(sid),
    db.prepare("SELECT ts, view_id, path, kind, target, place, label, x, y, h, vw FROM clicks WHERE sid = ? ORDER BY ts").bind(sid),
    db.prepare("SELECT ts, path, name, value FROM events WHERE sid = ? ORDER BY ts").bind(sid),
  ]);
  const visit = v.results[0] as Row | undefined;
  if (!visit) return null;
  const { vid, ...safe } = visit;
  const others = await db.prepare("SELECT sid, started, pages, entry, aff_clicks FROM visits WHERE vid = ? AND sid != ? ORDER BY started").bind(vid, sid).all();
  const p = (views.results as Row[]).map((x) => x.path);
  const f = (clicks.results as Row[]).filter((c) => c.kind === "aff").map((c) => c.target);
  return { visit: { ...safe, persona: persona(p, f, safe.active_ms) }, views: views.results, clicks: clicks.results, events: events.results, sameDay: others.results };
}

export async function clickmap(db: D1Database, r: Range, path: string, device: string) {
  const [W, A] = where(r);
  const dev = device === "mobile" ? " AND c.vw < 700" : device === "tablet" ? " AND c.vw >= 700 AND c.vw < 1100" : device === "desktop" ? " AND c.vw >= 1100" : "";
  const res = await db.prepare(`SELECT c.x, c.y, c.h, c.vw, c.kind k, c.target t, c.label l FROM clicks c JOIN visits v ON v.sid = c.sid WHERE ${W} AND c.path = ? AND c.x IS NOT NULL${dev} ORDER BY c.ts DESC LIMIT 6000`).bind(...A, path).all();
  const scroll = await db.prepare(`SELECT (x.scroll / 10) * 10 b, COUNT(*) n FROM views x JOIN visits v ON v.sid = x.sid WHERE ${W} AND x.path = ? GROUP BY 1`).bind(...A, path).all();
  return { points: res.results, scroll: scroll.results };
}

const CSV_COLS: Record<string, string> = {
  visits: "sid, day, started, last, entry, exit, pages, active_ms, max_scroll, channel, source, ref_host, ref_path, utm_source, utm_medium, utm_campaign, utm_term, utm_content, country, region, city, continent, tz, device, browser, os, screen, lang, theme, aff_clicks, out_clicks, events",
  views: "x.sid, x.ts, x.seq, x.path, x.prev, x.next, x.active_ms, x.scroll",
  clicks: "x.sid, x.ts, x.path, x.kind, x.target, x.place, x.label",
  events: "x.sid, x.ts, x.path, x.name, x.value",
};
export async function exportCsv(db: D1Database, r: Range, table: string): Promise<string | null> {
  const cols = CSV_COLS[table];
  if (!cols) return null;
  const [W, A] = where(r);
  const sql = table === "visits"
    ? `SELECT ${cols} FROM visits v WHERE ${W} ORDER BY started LIMIT 100000`
    : `SELECT ${cols} FROM ${table} x JOIN visits v ON v.sid = x.sid WHERE ${W} ORDER BY x.ts LIMIT 100000`;
  const res = await db.prepare(sql).bind(...A).all();
  const rows = res.results as Row[];
  const names = cols.split(",").map((c) => c.trim().replace(/^x\./, ""));
  const cell = (v: unknown) => {
    const s = v == null ? "" : String(v);
    // Guard against spreadsheet formula injection, and quote as needed.
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [names.join(","), ...rows.map((row) => names.map((n) => cell(row[n])).join(","))].join("\n");
}
