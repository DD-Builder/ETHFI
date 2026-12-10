import { AFFILIATES } from "../../data/affiliates";
import { C, PALETTE, bars, compact, countryName, donut, dur, esc, flag, fmt, funnel, heatGrid, histogram, kpi, pct, table, timeChart, ago, type BarRow, type Series } from "./charts";
import { worldMap } from "./map";
import { journey } from "./sankey";

type Row = Record<string, any>;
type Data = Row & { kpi: Row; prev: Row; range: Row };

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const view = $("#view");
const TABS = ["overview", "live", "money", "journeys", "pages", "sources", "audience", "visits", "clickmap"] as const;
type Tab = (typeof TABS)[number];
const FILTER_LABEL: Record<string, string> = { country: "Country", channel: "Channel", device: "Device", source: "Source", entry: "Landing page", browser: "Browser", os: "OS", campaign: "Campaign", city: "City" };
const partnerName = (id: string) => (AFFILIATES as Record<string, { name: string }>)[id]?.name ?? id;
const CH_ICON: Record<string, string> = { search: "🔎", ai: "✦", social: "💬", direct: "→", referral: "🔗", email: "✉", paid: "💲" };

const state = {
  tab: "overview" as Tab,
  range: "7d",
  from: 0,
  to: 0,
  filters: {} as Record<string, string>,
  data: null as Data | null,
  loading: 0,
};

// ───────────────────────── URL state ─────────────────────────
function readHash() {
  const [t, q] = location.hash.slice(1).split("?");
  state.tab = (TABS as readonly string[]).includes(t) ? (t as Tab) : "overview";
  const p = new URLSearchParams(q ?? "");
  state.range = p.get("range") ?? state.range ?? "7d";
  state.filters = {};
  for (const k of Object.keys(FILTER_LABEL)) { const v = p.get(k); if (v) state.filters[k] = v; }
  if (state.range === "custom") { state.from = Number(p.get("from")) || state.from; state.to = Number(p.get("to")) || state.to; }
  else computeRange();
}
function writeHash() {
  const p = new URLSearchParams({ range: state.range, ...state.filters });
  if (state.range === "custom") { p.set("from", String(state.from)); p.set("to", String(state.to)); }
  history.replaceState(null, "", `#${state.tab}?${p}`);
}
function computeRange() {
  const now = Date.now();
  const H = 3600_000, D = 86_400_000;
  const map: Record<string, number> = { "1h": H, "24h": D, "7d": 7 * D, "30d": 30 * D, "90d": 90 * D, "365d": 365 * D };
  if (state.range === "today") { const d = new Date(); d.setHours(0, 0, 0, 0); state.from = d.getTime(); }
  else state.from = now - (map[state.range] ?? 7 * D);
  state.to = now + 60_000;
}
const qs = (extra: Record<string, string> = {}) => new URLSearchParams({ from: String(state.from), to: String(state.to), off: String(-new Date().getTimezoneOffset()), ...state.filters, ...extra }).toString();

// ───────────────────────── API ─────────────────────────
async function api<T = any>(path: string, extra: Record<string, string> = {}): Promise<T> {
  const r = await fetch(`/api/admin/${path}?${qs(extra)}`, { credentials: "same-origin" });
  if (r.status === 401) { showLogin(); throw new Error("unauthorized"); }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `HTTP ${r.status}`);
  return r.json();
}

// ───────────────────────── sign-in ─────────────────────────
function showLogin(msg?: string) {
  $("#app").hidden = true;
  $("#login").hidden = false;
  if (msg) $("#login-msg").textContent = msg;
  $<HTMLInputElement>("#pw").focus();
}
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pw = $<HTMLInputElement>("#pw").value;
  const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
  if (r.ok) { $<HTMLInputElement>("#pw").value = ""; start(); return; }
  const err = (await r.json().catch(() => ({}))).error;
  $("#login-msg").textContent = err === "too-many-attempts" ? "Too many attempts. Try again in 15 minutes." : err === "not-configured" ? "No admin password is set yet. Add ADMIN_PASSWORD in Cloudflare Pages settings." : "That password didn't work.";
});
$("#logout").addEventListener("click", async () => { await fetch("/api/admin/logout", { method: "POST" }); showLogin("Signed out."); });

// ───────────────────────── chrome ─────────────────────────
function chrome() {
  document.querySelectorAll<HTMLElement>("#tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === state.tab));
  document.querySelectorAll<HTMLElement>("#ranges button").forEach((b) => b.classList.toggle("on", b.dataset.range === state.range));
  const f = $("#filters");
  f.innerHTML = Object.entries(state.filters).map(([k, v]) => `<button class="chip" data-unfilter="${esc(k)}">${esc(FILTER_LABEL[k] ?? k)}: <b>${esc(k === "country" ? `${flag(v)} ${countryName(v)}` : v)}</b> ×</button>`).join("") || `<span class="muted tiny">Click any row, bar or dot to filter everything by it.</span>`;
  const iso = (t: number) => new Date(t - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  $<HTMLInputElement>("#d-from").value = iso(state.from);
  $<HTMLInputElement>("#d-to").value = iso(Math.min(state.to, Date.now()));
  document.querySelectorAll<HTMLAnchorElement>("[data-export]").forEach((a) => (a.href = `/api/admin/export?${qs({ table: a.dataset.export! })}`));
}
document.addEventListener("click", (e) => {
  const t = e.target as Element;
  const rb = t.closest<HTMLElement>("#ranges button");
  if (rb) { state.range = rb.dataset.range!; computeRange(); reload(); return; }
  const tab = t.closest<HTMLAnchorElement>("#tabs a");
  if (tab) { e.preventDefault(); state.tab = tab.dataset.tab as Tab; writeHash(); render(); return; }
  const un = t.closest<HTMLElement>("[data-unfilter]");
  if (un) { delete state.filters[un.dataset.unfilter!]; reload(); return; }
  const f = t.closest<HTMLElement>("[data-filter]");
  if (f && !t.closest("a[href]")) { state.filters[f.dataset.filter!] = f.dataset.value!; reload(); return; }
  const sid = t.closest<HTMLElement>("[data-sid]");
  if (sid) { openVisit(sid.dataset.sid!); return; }
  const goto = t.closest<HTMLElement>("[data-goto]");
  if (goto) { const [tb, page] = goto.dataset.goto!.split("|"); state.tab = tb as Tab; if (page) cm.path = page; writeHash(); render(); }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDrawer();
  if (e.key === "Enter" && (e.target as Element).matches("[data-filter]")) (e.target as HTMLElement).click();
});
for (const id of ["#d-from", "#d-to"]) $(id).addEventListener("change", () => {
  const f = $<HTMLInputElement>("#d-from").valueAsDate, t = $<HTMLInputElement>("#d-to").valueAsDate;
  if (!f || !t) return;
  const off = new Date().getTimezoneOffset() * 60_000;
  state.range = "custom"; state.from = f.getTime() + off; state.to = t.getTime() + off + 86_400_000;
  reload();
});
$("#refresh").addEventListener("click", () => { if (state.range !== "custom") computeRange(); reload(); });
addEventListener("hashchange", () => { const r = state.range; readHash(); if (r !== state.range) reload(); else render(); });

// ───────────────────────── load ─────────────────────────
async function reload() {
  writeHash();
  chrome();
  const ticket = ++state.loading;
  view.classList.add("busy");
  try {
    const d = await api<Data>("data");
    if (ticket !== state.loading) return;
    state.data = d;
    $("#updated").textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    $("#notice").hidden = true;
    render();
  } catch (e) {
    if ((e as Error).message === "unauthorized") return;
    const m = (e as Error).message;
    $("#notice").hidden = false;
    $("#notice").innerHTML = m === "no-database"
      ? "<b>No database is connected yet.</b> Bind a D1 database named <code>DB</code> to the Pages project; visits start recording right away."
      : `Couldn't load data (${esc(m)}).`;
    view.innerHTML = "";
  } finally {
    view.classList.remove("busy");
  }
}

function render() {
  chrome();
  stopLive();
  const d = state.data;
  if (state.tab === "live") return renderLive();
  if (state.tab === "visits") return renderVisits();
  if (state.tab === "clickmap") return renderClickmap();
  if (!d) return;
  ({ overview: renderOverview, money: renderMoney, journeys: renderJourneys, pages: renderPages, sources: renderSources, audience: renderAudience } as Record<string, (d: Data) => void>)[state.tab]?.(d);
  view.querySelectorAll(".card").forEach((c, i) => ((c as HTMLElement).style.animationDelay = `${Math.min(i, 12) * 30}ms`));
}

// ───────────────────────── helpers ─────────────────────────
const card = (title: string, body: string, opts: { span?: number; id?: string; sub?: string; tools?: string } = {}) =>
  `<div class="card${opts.span ? ` s${opts.span}` : ""}" ${opts.id ? `id="${opts.id}"` : ""}><div class="c-h"><h3>${title}</h3>${opts.sub ? `<span class="muted tiny">${opts.sub}</span>` : ""}${opts.tools ?? ""}</div><div class="c-b">${body}</div></div>`;
const bucketLabel = (d: Data) => (t: number) => {
  const dt = new Date(t);
  return d.range.bucket < 86_400_000 ? dt.toLocaleString([], { weekday: "short", hour: "2-digit" }) : dt.toLocaleDateString([], { month: "short", day: "numeric" });
};
/** Fill missing buckets so lines don't skip empty hours/days. */
function filled(d: Data, rows: Row[], key: string): { t: number[]; v: (k: string) => number[] } {
  const B = d.range.bucket, off = d.range.off * 60_000;
  const start = Math.floor((d.range.from + off) / B) * B - off;
  const end = Math.min(d.range.to, Date.now());
  const t: number[] = [];
  for (let x = start; x <= end; x += B) t.push(x);
  const m = new Map(rows.map((r) => [Number(r[key]), r]));
  return { t, v: (k) => t.map((x) => Number(m.get(x)?.[k] ?? 0)) };
}
const rowsTo = (rows: Row[], filter?: string, icon?: (r: Row) => string, label?: (r: Row) => string): BarRow[] =>
  rows.map((r) => ({ k: String(r.k ?? "(none)"), label: label ? label(r) : r.k == null ? "(unknown)" : String(r.k), v: Number(r.visits ?? r.clicks ?? r.n ?? 0), sub: r.conv !== undefined ? Number(r.conv) : undefined, note: r.active !== undefined && r.active !== null ? dur(r.active) : undefined, filter: filter ? [filter, r.k == null ? "(none)" : String(r.k)] : undefined, icon: icon?.(r) }));
const pageLink = (p: string) => `<a href="${esc(p)}" target="_blank" rel="noopener" class="pl">${esc(p)}</a>`;

// ───────────────────────── Overview ─────────────────────────
function renderOverview(d: Data) {
  const k = d.kpi, p = d.prev;
  const s = filled(d, d.series, "t");
  const engaged = d.activeDist.filter((r: Row) => r.b >= 1).reduce((a: number, r: Row) => a + r.n, 0);
  const multi = d.pagesDist.filter((r: Row) => r.b >= 2).reduce((a: number, r: Row) => a + r.n, 0);
  view.innerHTML = `
    <div class="kpis">
      ${kpi("Visitors", compact(k.visitors), k.visitors, p?.visitors, s.v("visitors"), { tip: "Unique visitors per day, summed. Ids reset daily, so one person on two days counts twice." })}
      ${kpi("Visits", compact(k.visits), k.visits, p?.visits, s.v("visits"))}
      ${kpi("Page views", compact(k.views), k.views, p?.views, s.v("views"), { color: C.sky })}
      ${kpi("Engaged time / visit", dur(k.avg_active), k.avg_active, p?.avg_active, s.v("active"), { color: C.violet, tip: "Time the page was visible and the reader was active (scrolling, moving, typing) in the last 30 seconds." })}
      ${kpi("Pages / visit", fmt(k.avg_pages, 2), k.avg_pages, p?.avg_pages, [])}
      ${kpi("Bounce rate", pct(k.bounces, k.visits), k.visits ? k.bounces / k.visits : 0, p?.visits ? p.bounces / p.visits : undefined, [], { invert: true, color: C.coral, tip: "One page, no clicks, no interaction." })}
      ${kpi("Partner clicks", compact(k.aff_clicks), k.aff_clicks, p?.aff_clicks, s.v("aff"), { color: C.amber })}
      ${kpi("Visit → partner", pct(k.converted, k.visits, 2), k.visits ? k.converted / k.visits : 0, p?.visits ? p.converted / p.visits : undefined, s.v("conv"), { color: C.amber, tip: "Share of visits that clicked at least one partner link." })}
    </div>
    <div class="grid">
      ${card("Traffic", `<div id="ov-chart"></div><div class="legend"><span><i style="background:${C.mint}"></i>Visits</span><span><i style="background:${C.sky}"></i>Page views</span><span><i style="background:${C.amber}"></i>Partner clicks (right axis)</span></div>`, { span: 8 })}
      ${card("The money funnel", funnel([
        { k: "Visits", v: k.visits },
        { k: "Engaged 10s+", v: engaged },
        { k: "Read 2+ pages", v: multi },
        { k: "Clicked a partner", v: k.converted, note: `${fmt(k.aff_clicks)} partner clicks in total` },
      ]), { span: 4 })}
      ${card("Where visits land", bars(rowsTo(d.entries.slice(0, 8), "entry"), { subLabel: "went on to click a partner" }), { span: 4, tools: `<button class="lnk" data-goto="journeys">Journeys →</button>` })}
      ${card("Channels", donut(d.channels.map((r: Row) => ({ k: `${CH_ICON[r.k] ?? ""} ${r.k ?? "unknown"}`, v: r.visits, filter: ["channel", r.k] as [string, string] }))), { span: 4 })}
      ${card("Partner clicks by partner", bars(d.affByPartner.map((r: Row) => ({ k: r.k, label: partnerName(r.k), v: r.clicks, note: `${fmt(r.visits)} visits` })), { color: "rgba(242,180,65,.22)", empty: "No partner clicks in this range yet." }), { span: 4, tools: `<button class="lnk" data-goto="money">Revenue →</button>` })}
      ${card("Visitors around the world", worldMap(d.points, d.cities), { span: 8, tools: `<button class="lnk" data-goto="audience">Audience →</button>` })}
      ${card("Reader types", bars(d.personas.map((r: Row) => ({ k: r.k, v: r.visits, sub: r.conv, note: dur(r.active) })), { subLabel: "clicked a partner" }), { span: 4, sub: "Inferred from pages read" })}
      ${card("When people visit", heatGrid(d.heat), { span: 6, sub: "Your local time" })}
      ${card("Top pages", bars(d.pages.slice(0, 8).map((r: Row) => ({ k: r.path, v: r.views, note: dur(r.active) }))), { span: 6, tools: `<button class="lnk" data-goto="pages">All pages →</button>` })}
    </div>`;
  timeChart($("#ov-chart"), s.t, [
    { name: "Partner clicks", color: C.amber, values: s.v("aff"), axis: "right", bars: true },
    { name: "Visits", color: C.mint, values: s.v("visits") },
    { name: "Page views", color: C.sky, values: s.v("views") },
  ], bucketLabel(d));
}

// ───────────────────────── Partners & revenue ─────────────────────────
const EPC_KEY = "ethfi-admin-epc";
const epc: Record<string, number> = (() => { try { return JSON.parse(localStorage.getItem(EPC_KEY) ?? "{}"); } catch { return {}; } })();
function renderMoney(d: Data) {
  const ids = Object.keys(AFFILIATES);
  const clicks = new Map(d.affByPartner.map((r: Row) => [r.k, r]));
  const est = ids.reduce((a, id) => a + (Number((clicks.get(id) as Row | undefined)?.clicks ?? 0) * (epc[id] ?? 0)), 0);
  const s = filled(d, d.series, "t");
  const perPartner = new Map<string, Map<number, number>>();
  for (const r of d.affSeries) { const m = perPartner.get(r.p) ?? new Map(); m.set(Number(r.t), r.n); perPartner.set(r.p, m); }
  const places = new Map<string, number>();
  for (const r of d.affByPlace) places.set(r.k ?? "body", (places.get(r.k ?? "body") ?? 0) + r.clicks);
  const pageViews = new Map(d.pages.map((r: Row) => [r.path, r.views]));
  const byPage = new Map<string, { clicks: number; partners: Map<string, number> }>();
  for (const r of d.affByPage) { const e = byPage.get(r.k) ?? { clicks: 0, partners: new Map() }; e.clicks += r.clicks; e.partners.set(r.p, (e.partners.get(r.p) ?? 0) + r.clicks); byPage.set(r.k, e); }
  const pageRows = [...byPage].map(([path, e]) => ({ path, clicks: e.clicks, views: Number(pageViews.get(path) ?? 0), partners: e.partners }));
  const timing = d.affTiming as Row[];
  const tb = [[0, 30e3, "<30s"], [30e3, 60e3, "30–60s"], [60e3, 180e3, "1–3m"], [180e3, 600e3, "3–10m"], [600e3, Infinity, "10m+"]] as const;
  view.innerHTML = `
    <div class="kpis">
      ${kpi("Partner clicks", compact(d.kpi.aff_clicks), d.kpi.aff_clicks, d.prev?.aff_clicks, s.v("aff"), { color: C.amber })}
      ${kpi("Visits that clicked", compact(d.kpi.converted), d.kpi.converted, d.prev?.converted, s.v("conv"), { color: C.amber })}
      ${kpi("Visit → partner rate", pct(d.kpi.converted, d.kpi.visits, 2), d.kpi.visits ? d.kpi.converted / d.kpi.visits : 0, d.prev?.visits ? d.prev.converted / d.prev.visits : undefined, [], { color: C.amber })}
      ${kpi("Partner clicks / 1,000 views", fmt(d.kpi.views ? (d.kpi.aff_clicks / d.kpi.views) * 1000 : 0, 1), d.kpi.views ? d.kpi.aff_clicks / d.kpi.views : 0, d.prev?.views ? d.prev.aff_clicks / d.prev.views : undefined, [])}
      ${kpi("Estimated earnings", `$${fmt(est, 2)}`, est, undefined, [], { color: C.amber, tip: "Clicks × your earnings-per-click estimates below. Replace them with real figures from each programme's dashboard." })}
      ${kpi("Other outbound clicks", compact(d.kpi.out_clicks), d.kpi.out_clicks, d.prev?.out_clicks, [], { color: C.sky, tip: "Clicks to non-partner sites: a hint of what readers want that we don't offer yet." })}
    </div>
    <div class="grid">
      ${card("Partner clicks over time", `<div id="m-chart"></div><div class="legend" id="m-legend"></div>`, { span: 8 })}
      ${card("Earnings per click (your estimates)", `<table class="dt epc"><thead><tr><th>Partner</th><th class="n">Clicks</th><th class="n">$ / click</th><th class="n">Est.</th></tr></thead><tbody>${ids.map((id) => {
        const c = Number((clicks.get(id) as Row | undefined)?.clicks ?? 0);
        return `<tr><td>${esc(partnerName(id))}${AFFILIATES[id as keyof typeof AFFILIATES].affiliateUrl ? "" : ` <span class="tag" data-tip="No tracking link yet: these clicks earn nothing until the programme approves you.">not live</span>`}</td><td class="n">${fmt(c)}</td><td class="n"><input type="number" step="0.01" min="0" data-epc="${id}" value="${epc[id] ?? ""}" placeholder="0.00"/></td><td class="n">$${fmt(c * (epc[id] ?? 0), 2)}</td></tr>`;
      }).join("")}</tbody></table>`, { span: 4, sub: "Saved in this browser" })}
      ${card("Which placement earns", bars([...places].sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ k, label: placeName(k), v })), { color: "rgba(242,180,65,.22)", empty: "No partner clicks yet." }), { span: 4, sub: "Where on the page the link was" })}
      ${card("Money pages", `<div id="m-pages"></div>`, { span: 8, sub: "Partner clicks per page, and per 100 views" })}
      ${card("Click paths that end at a partner", d.toPartner.length ? `<ol class="paths">${d.toPartner.map((r: Row) => `<li><span class="pth">${r.k.split(" → ").map((x: string) => x.startsWith("partner:") ? `<b class="pt">💰 ${esc(partnerName(x.slice(8)))}</b>` : `<span>${esc(x)}</span>`).join('<i>→</i>')}</span><b>${fmt(r.n)}</b></li>`).join("")}</ol>` : `<p class="empty">No partner clicks yet.</p>`, { span: 7, sub: "Most common sequences of pages before the click" })}
      ${card("How fast they click", histogram(tb.map(([a, b, k]) => ({ k, v: timing.filter((t) => t.ms >= a && t.ms < b).length })), C.amber) + `<p class="tiny muted" style="margin-top:10px">Median page number of the click: ${fmt(median(timing.map((t) => t.seq)), 1)}</p>`, { span: 5, sub: "Time from landing to partner click" })}
      ${card("Sources that earn", `<div id="m-src"></div>`, { span: 6 })}
      ${card("Exact links clicked", `<div id="m-labels"></div>`, { span: 6 })}
      ${card("Outbound (non-partner) clicks", bars(outHosts(d.outbound), { color: "rgba(108,184,255,.2)", empty: "No outbound clicks." }), { span: 12, sub: "Where readers go that isn't a partner: possible partner ideas" })}
    </div>`;
  const parts = [...perPartner.keys()];
  const sp = filled(d, [], "t");
  timeChart($("#m-chart"), sp.t, parts.length ? parts.map((p, i) => ({ name: partnerName(p), color: PALETTE[(i + 1) % PALETTE.length], values: sp.t.map((t) => perPartner.get(p)?.get(t) ?? 0), bars: true } as Series)) : [{ name: "Partner clicks", color: C.amber, values: sp.t.map(() => 0) }], bucketLabel(d), { stack: true });
  $("#m-legend").innerHTML = parts.map((p, i) => `<span><i style="background:${PALETTE[(i + 1) % PALETTE.length]}"></i>${esc(partnerName(p))}</span>`).join("");
  table($("#m-pages"), pageRows, [
    { k: "path", label: "Page", v: (r) => r.path, fmt: (r) => pageLink(r.path) },
    { k: "clicks", label: "Partner clicks", v: (r) => r.clicks, num: true },
    { k: "views", label: "Views", v: (r) => r.views, num: true },
    { k: "rate", label: "Per 100 views", v: (r) => (r.views ? (r.clicks / r.views) * 100 : 0), fmt: (r) => (r.views ? fmt((r.clicks / r.views) * 100, 1) : "—"), num: true },
    { k: "mix", label: "Partners", v: (r) => r.partners.size, fmt: (r) => [...r.partners].sort((a, b) => b[1] - a[1]).map(([p, n]) => `<span class="tag">${esc(partnerName(p))} ${n}</span>`).join(" ") },
  ], { sort: "clicks", empty: "No partner clicks in this range yet.", limit: 12 });
  table($("#m-src"), d.affBySource as Row[], [
    { k: "k", label: "Source", v: (r) => r.k, fmt: (r) => `${CH_ICON[r.ch] ?? ""} ${esc(r.k)}` },
    { k: "p", label: "Partner", v: (r) => partnerName(r.p) },
    { k: "clicks", label: "Clicks", v: (r) => r.clicks, num: true },
  ], { sort: "clicks", empty: "No partner clicks yet.", limit: 12 });
  table($("#m-labels"), d.affLabels as Row[], [
    { k: "k", label: "Link text", v: (r) => r.k ?? "" },
    { k: "pl", label: "Placement", v: (r) => placeName(r.pl) },
    { k: "clicks", label: "Clicks", v: (r) => r.clicks, num: true },
  ], { sort: "clicks", empty: "No partner clicks yet.", limit: 12 });
  view.querySelectorAll<HTMLInputElement>("[data-epc]").forEach((i) => i.addEventListener("change", () => {
    const v = Number(i.value);
    if (Number.isFinite(v) && v > 0) epc[i.dataset.epc!] = v; else delete epc[i.dataset.epc!];
    localStorage.setItem(EPC_KEY, JSON.stringify(epc));
    renderMoney(d);
  }));
}
function outHosts(rows: Row[]): BarRow[] {
  const m = new Map<string, { n: number; pages: Map<string, number> }>();
  for (const r of rows) { const e = m.get(r.k) ?? { n: 0, pages: new Map() }; e.n += r.clicks; e.pages.set(r.pg, (e.pages.get(r.pg) ?? 0) + r.clicks); m.set(r.k, e); }
  return [...m].sort((a, b) => b[1].n - a[1].n).slice(0, 15).map(([k, e]) => ({ k, v: e.n, note: `mostly from ${[...e.pages].sort((a, b) => b[1] - a[1])[0][0]}` }));
}
const PLACES: Record<string, string> = { "next-steps": "Next-step cards", "partner-box": "Tools box (end of guide)", "guide-top": "Tools line (top of guide)", checklist: "Home checklist", "wallet-picks": "Wallets: pick cards", hero: "Home hero", nav: "Header", footer: "Footer" };
const placeName = (k?: string) => PLACES[k ?? ""] ?? (k || "Page body");
const median = (v: number[]) => { if (!v.length) return 0; const s = [...v].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// ───────────────────────── Journeys ─────────────────────────
let jSteps = 4, jPer = 7;
function renderJourneys(d: Data) {
  view.innerHTML = `<div class="grid">
    ${card("Visitor flow", `<div id="sankey"></div>`, { span: 12, sub: "Where people land, where they go next, and how they leave", tools: `<label class="ctl">Steps <select id="j-steps">${[2, 3, 4, 5].map((n) => `<option ${n === jSteps ? "selected" : ""}>${n}</option>`).join("")}</select></label><label class="ctl">Pages per step <select id="j-per">${[4, 7, 10, 15].map((n) => `<option ${n === jPer ? "selected" : ""}>${n}</option>`).join("")}</select></label>` })}
    ${card("Landing pages", bars(rowsTo(d.entries, "entry"), { subLabel: "clicked a partner" }), { span: 6, sub: "Bar highlight = share that clicked a partner" })}
    ${card("Exit pages", bars(rowsTo(d.exits)), { span: 6, sub: "Last page before leaving" })}
    ${card("Page-to-page moves", `<div id="j-moves"></div>`, { span: 7 })}
    ${card("Links people click inside the site", `<div id="j-links"></div>`, { span: 5 })}
  </div>`;
  journey($("#sankey"), d.flows, jSteps, jPer);
  $("#j-steps").addEventListener("change", (e) => { jSteps = Number((e.target as HTMLSelectElement).value); journey($("#sankey"), d.flows, jSteps, jPer); });
  $("#j-per").addEventListener("change", (e) => { jPer = Number((e.target as HTMLSelectElement).value); journey($("#sankey"), d.flows, jSteps, jPer); });
  const moves = new Map<string, number>();
  const outOf = new Map<string, number>();
  for (const f of d.flows as Row[]) { moves.set(`${f.a}\u0000${f.b}`, (moves.get(`${f.a}\u0000${f.b}`) ?? 0) + f.n); outOf.set(f.a, (outOf.get(f.a) ?? 0) + f.n); }
  table($("#j-moves"), [...moves].map(([k, n]) => { const [a, b] = k.split("\u0000"); return { a, b, n, share: n / (outOf.get(a) || 1) }; }), [
    { k: "a", label: "From", v: (r) => r.a, fmt: (r) => pageLink(r.a) },
    { k: "b", label: "To", v: (r) => r.b, fmt: (r) => r.b.startsWith("partner:") ? `<b class="pt">💰 ${esc(partnerName(r.b.slice(8)))}</b>` : r.b === "exit" ? `<span class="muted">⎋ left</span>` : r.b.startsWith("out:") ? `↗ ${esc(r.b.slice(4))}` : pageLink(r.b) },
    { k: "n", label: "Times", v: (r) => r.n, num: true },
    { k: "share", label: "% of moves from page", v: (r) => r.share, fmt: (r) => fmt(r.share * 100, 1) + "%", num: true },
  ], { sort: "n", limit: 15 });
  table($("#j-links"), d.internal as Row[], [
    { k: "lb", label: "Link", v: (r) => r.lb ?? "", fmt: (r) => `${esc(r.lb || r.b)}<div class="tiny muted">${esc(r.a)} → ${esc(r.b)}</div>` },
    { k: "pl", label: "Where", v: (r) => placeName(r.pl) },
    { k: "clicks", label: "Clicks", v: (r) => r.clicks, num: true },
  ], { sort: "clicks", empty: "No internal link clicks yet.", limit: 15 });
}

// ───────────────────────── Pages ─────────────────────────
function renderPages(d: Data) {
  const aff = new Map<string, number>();
  for (const r of d.affByPage) aff.set(r.k, (aff.get(r.k) ?? 0) + r.clicks);
  view.innerHTML = `<div class="grid">${card("Every page", `<div id="p-table"></div>`, { span: 12, sub: "Click a row for where readers came from and went next" })}
    ${card("How far people scroll", histogram(d.scrollDist.map((r: Row) => ({ k: `${r.b}%`, v: r.n })), C.sky), { span: 6, sub: "Deepest point reached, all page views" })}
    ${card("Engaged time per visit", histogram([["<10s", 0], ["10–30s", 1], ["30–60s", 2], ["1–3m", 3], ["3–10m", 4], ["10m+", 5]].map(([k, b]) => { const r = d.activeDist.find((x: Row) => x.b === b); return { k: String(k), v: r?.n ?? 0, sub: r?.conv ?? 0 }; })), { span: 6, sub: "Gold = share of those visits that clicked a partner" })}
    <div class="card s12" id="p-detail" hidden></div></div>`;
  table($("#p-table"), d.pages as Row[], [
    { k: "path", label: "Page", v: (r) => r.path, fmt: (r) => `${pageLink(r.path)}<div class="tiny muted">${esc(r.title ?? "")}</div>` },
    { k: "views", label: "Views", v: (r) => r.views, num: true },
    { k: "visits", label: "Visits", v: (r) => r.visits, num: true },
    { k: "active", label: "Avg engaged", v: (r) => r.active, fmt: (r) => dur(r.active), num: true },
    { k: "scroll", label: "Avg scroll", v: (r) => r.scroll, fmt: (r) => `<span class="meter"><span style="width:${r.scroll}%"></span></span>${fmt(r.scroll)}%`, num: true },
    { k: "entries", label: "Landings", v: (r) => r.entries, num: true },
    { k: "exitr", label: "Exit rate", v: (r) => r.exits / r.views, fmt: (r) => pct(r.exits, r.views, 0), num: true },
    { k: "aff", label: "Partner clicks", v: (r) => aff.get(r.path) ?? 0, fmt: (r) => (aff.get(r.path) ? `<b class="pt">${fmt(aff.get(r.path)!)}</b>` : "0"), num: true },
    { k: "affr", label: "per 100 views", v: (r) => ((aff.get(r.path) ?? 0) / r.views) * 100, fmt: (r) => fmt(((aff.get(r.path) ?? 0) / r.views) * 100, 1), num: true },
  ], { sort: "views", limit: 100, onRow: (r) => pageDetail(d, r.path) });
}
function pageDetail(d: Data, path: string) {
  const el = $("#p-detail");
  const from = (d.flows as Row[]).filter((f) => f.b === path).reduce((m, f) => m.set(f.a, (m.get(f.a) ?? 0) + f.n), new Map<string, number>());
  const entries = (d.pages as Row[]).find((p) => p.path === path)?.entries ?? 0;
  if (entries) from.set("(landed here)", entries);
  const to = (d.flows as Row[]).filter((f) => f.a === path).reduce((m, f) => m.set(f.b, (m.get(f.b) ?? 0) + f.n), new Map<string, number>());
  const lab = (k: string) => (k.startsWith("partner:") ? `💰 ${partnerName(k.slice(8))}` : k.startsWith("out:") ? `↗ ${k.slice(4)}` : k === "exit" ? "⎋ Left the site" : k);
  el.hidden = false;
  el.innerHTML = `<div class="c-h"><h3>${esc(path)}</h3><button class="lnk" data-goto="clickmap|${esc(path)}">Open click map →</button></div><div class="c-b two">
    <div><div class="lbl">Came from</div>${bars([...from].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => ({ k, v })))}</div>
    <div><div class="lbl">Went next</div>${bars([...to].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => ({ k, label: lab(k), v })), { color: "rgba(242,180,65,.18)" })}</div></div>`;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ───────────────────────── Sources ─────────────────────────
function renderSources(d: Data) {
  const ai = (d.sources as Row[]).filter((r) => r.ch === "ai");
  const search = (d.sources as Row[]).filter((r) => r.ch === "search");
  const social = (d.sources as Row[]).filter((r) => r.ch === "social");
  view.innerHTML = `<div class="grid">
    ${card("Channels", bars(rowsTo(d.channels, "channel", (r) => CH_ICON[r.k] ?? ""), { subLabel: "clicked a partner" }), { span: 5, sub: "Bar highlight = visits that clicked a partner · number = engaged time" })}
    ${card("Channel mix over the range", donut(d.channels.map((r: Row) => ({ k: r.k ?? "unknown", v: r.visits, filter: ["channel", r.k] as [string, string] }))), { span: 3 })}
    ${card("AI assistants", bars(ai.map((r) => ({ k: r.k, v: r.visits, sub: r.conv, note: dur(r.active), filter: ["source", r.k] as [string, string] })), { empty: "No visits from AI assistants yet." }), { span: 4, sub: "ChatGPT, Perplexity, Claude, Gemini…" })}
    ${card("Search engines", bars(search.map((r) => ({ k: r.k, v: r.visits, sub: r.conv, note: dur(r.active), filter: ["source", r.k] as [string, string] })), { empty: "No search visits yet." }), { span: 4 })}
    ${card("Social & communities", bars(social.map((r) => ({ k: r.k, v: r.visits, sub: r.conv, note: dur(r.active), filter: ["source", r.k] as [string, string] })), { empty: "No social visits yet." }), { span: 4 })}
    ${card("All sources", `<div id="s-all"></div>`, { span: 4 })}
    ${card("Referring pages", `<div id="s-ref"></div>`, { span: 6, sub: "Exact page that linked to us (no query strings)" })}
    ${card("Campaigns (UTM)", `<div id="s-utm"></div>`, { span: 6, sub: "Tag your own links: ?utm_source=reddit&utm_campaign=launch" })}
  </div>`;
  const srcCols = [
    { k: "k", label: "Source", v: (r: Row) => r.k, fmt: (r: Row) => `<span data-filter="source" data-value="${esc(r.k)}" class="fl">${CH_ICON[r.ch] ?? ""} ${esc(r.k)}</span>` },
    { k: "visits", label: "Visits", v: (r: Row) => r.visits, num: true },
    { k: "conv", label: "→ Partner", v: (r: Row) => r.conv / r.visits, fmt: (r: Row) => pct(r.conv, r.visits), num: true },
  ];
  table($("#s-all"), d.sources as Row[], srcCols, { sort: "visits" });
  table($("#s-ref"), d.referrers as Row[], [
    { k: "k", label: "Page", v: (r) => r.k, fmt: (r) => `<a href="https://${esc(r.k)}" target="_blank" rel="noopener noreferrer" class="pl">${esc(r.k)}</a>` },
    { k: "visits", label: "Visits", v: (r) => r.visits, num: true },
    { k: "active", label: "Engaged", v: (r) => r.active, fmt: (r) => dur(r.active), num: true },
    { k: "conv", label: "→ Partner", v: (r) => r.conv, num: true },
  ], { sort: "visits", empty: "No referrers yet." });
  table($("#s-utm"), d.campaigns as Row[], [
    { k: "k", label: "Campaign", v: (r) => r.k, fmt: (r) => `<span data-filter="campaign" data-value="${esc(r.k)}" class="fl">${esc(r.k)}</span><div class="tiny muted">${esc(r.src)} / ${esc(r.med)}</div>` },
    { k: "visits", label: "Visits", v: (r) => r.visits, num: true },
    { k: "conv", label: "→ Partner", v: (r) => r.conv, num: true },
  ], { sort: "visits", empty: "No tagged campaigns yet." });
}

// ───────────────────────── Audience ─────────────────────────
function renderAudience(d: Data) {
  const ctry = (r: Row) => `${flag(r.k)} ${countryName(r.k)}`;
  const tech = (rows: Row[], f?: string) => bars(rowsTo(rows.slice(0, 10), f), { subLabel: "clicked a partner" });
  view.innerHTML = `<div class="grid">
    ${card("Where visitors are", worldMap(d.points, d.cities), { span: 8, sub: "Dots: visit locations (about 10 km). Bubbles: cities. Gold: clicks partners more than average." })}
    ${card("Countries", bars(rowsTo(d.countries.slice(0, 15), "country", undefined, ctry), { subLabel: "clicked a partner" }), { span: 4 })}
    ${card("Cities", `<div id="a-cities"></div>`, { span: 6 })}
    ${card("Regions", `<div id="a-regions"></div>`, { span: 6 })}
    ${card("Device", donut(d.devices.map((r: Row) => ({ k: r.k ?? "unknown", v: r.visits, filter: ["device", r.k] as [string, string] }))), { span: 4 })}
    ${card("Browser", tech(d.browsers, "browser"), { span: 4 })}
    ${card("Operating system", tech(d.oses, "os"), { span: 4 })}
    ${card("Screen sizes", tech(d.screens), { span: 4 })}
    ${card("Languages", tech(d.langs), { span: 4 })}
    ${card("Time zones", tech(d.tzs), { span: 4 })}
    ${card("Networks", tech(d.orgs), { span: 4, sub: "The visitor's internet provider or organization" })}
    ${card("Light or dark mode", donut(d.themes.map((r: Row) => ({ k: r.k ?? "unknown", v: r.visits }))), { span: 4 })}
    ${card("Continents", tech(d.continents), { span: 4 })}
    ${card("Reader types", bars(d.personas.map((r: Row) => ({ k: r.k, v: r.visits, sub: r.conv, note: dur(r.active) })), { subLabel: "clicked a partner" }), { span: 6, sub: "Inferred per visit from pages read and clicks" })}
    ${card("Pages per visit", histogram([1, 2, 3, 4, 5, 10].map((b) => { const r = d.pagesDist.find((x: Row) => x.b === b); return { k: b === 5 ? "5–9" : b === 10 ? "10+" : String(b), v: r?.n ?? 0, sub: r?.conv ?? 0 }; })), { span: 6 })}
    ${card("Activity by hour and weekday", heatGrid(d.heat), { span: 12, sub: "Your local time" })}
  </div>`;
  table($("#a-cities"), d.cities as Row[], [
    { k: "k", label: "City", v: (r) => r.k, fmt: (r) => `<span data-filter="city" data-value="${esc(r.k)}" class="fl">${flag(r.c)} ${esc(r.k)}</span>` },
    { k: "visits", label: "Visits", v: (r) => r.visits, num: true },
    { k: "active", label: "Engaged", v: (r) => r.active, fmt: (r) => dur(r.active), num: true },
    { k: "conv", label: "→ Partner", v: (r) => r.conv, num: true },
  ], { sort: "visits", limit: 15 });
  table($("#a-regions"), d.regions as Row[], [
    { k: "k", label: "Region", v: (r) => r.k, fmt: (r) => `${flag(r.c)} ${esc(r.k)}` },
    { k: "visits", label: "Visits", v: (r) => r.visits, num: true },
    { k: "active", label: "Engaged", v: (r) => r.active, fmt: (r) => dur(r.active), num: true },
    { k: "conv", label: "→ Partner", v: (r) => r.conv, num: true },
  ], { sort: "visits", limit: 15 });
}

// ───────────────────────── Every visit ─────────────────────────
const vs = { offset: 0, sort: "recent", q: "", converted: false };
async function renderVisits() {
  view.innerHTML = `<div class="card s12"><div class="c-h"><h3>Every visit</h3><span class="muted tiny" id="v-total"></span>
    <div class="vtools"><input id="v-q" placeholder="Visited page contains…" value="${esc(vs.q)}"/><label class="ctl"><input type="checkbox" id="v-conv" ${vs.converted ? "checked" : ""}/> clicked a partner</label>
    <select id="v-sort"><option value="recent">Newest</option><option value="active">Longest</option><option value="pages">Most pages</option><option value="aff">Most partner clicks</option></select></div></div>
    <div class="c-b"><div id="v-list" class="vlist"><div class="loading">Loading…</div></div><div class="pager"><button id="v-prev" class="ghost">← Newer</button><button id="v-next" class="ghost">Older →</button></div></div></div>`;
  $<HTMLSelectElement>("#v-sort").value = vs.sort;
  let t: number;
  $("#v-q").addEventListener("input", (e) => { clearTimeout(t); t = window.setTimeout(() => { vs.q = (e.target as HTMLInputElement).value; vs.offset = 0; loadVisits(); }, 300); });
  $("#v-conv").addEventListener("change", (e) => { vs.converted = (e.target as HTMLInputElement).checked; vs.offset = 0; loadVisits(); });
  $("#v-sort").addEventListener("change", (e) => { vs.sort = (e.target as HTMLSelectElement).value; vs.offset = 0; loadVisits(); });
  $("#v-prev").addEventListener("click", () => { vs.offset = Math.max(0, vs.offset - 50); loadVisits(); });
  $("#v-next").addEventListener("click", () => { vs.offset += 50; loadVisits(); });
  await loadVisits();
}
async function loadVisits() {
  const r = await api<{ total: number; rows: Row[] }>("visits", { limit: "50", offset: String(vs.offset), sort: vs.sort, ...(vs.q ? { q: vs.q } : {}), ...(vs.converted ? { converted: "1" } : {}) }).catch(() => null);
  if (!r || state.tab !== "visits") return;
  $("#v-total").textContent = `${fmt(r.total)} visits · showing ${fmt(Math.min(r.total, vs.offset + 1))}–${fmt(Math.min(r.total, vs.offset + 50))}`;
  ($("#v-prev") as HTMLButtonElement).disabled = vs.offset === 0;
  ($("#v-next") as HTMLButtonElement).disabled = vs.offset + 50 >= r.total;
  $("#v-list").innerHTML = r.rows.length ? r.rows.map(visitCard).join("") : `<p class="empty">No visits match.</p>`;
}
function visitCard(v: Row): string {
  const pathStr = v.paths.slice(0, 7).map((p: string) => `<span>${esc(p)}</span>`).join("<i>→</i>") + (v.paths.length > 7 ? `<i>…</i><span class="muted">+${v.paths.length - 7}</span>` : "");
  const end = v.affs.length ? v.affs.map((a: string) => `<b class="pt">💰 ${esc(partnerName(a))}</b>`).join(" ") : v.out_clicks ? `<span class="muted">↗ left via link</span>` : "";
  return `<div class="vrow${v.aff_clicks ? " hot" : ""}" data-sid="${esc(v.sid)}" tabindex="0" role="button">
    <div class="v-who"><span class="v-flag">${flag(v.country)}</span><div><b>${esc(v.city ?? countryName(v.country))}</b><div class="tiny muted">${esc([v.region, v.country && countryName(v.country)].filter(Boolean).join(", "))}</div></div></div>
    <div class="v-meta"><span class="tag">${esc(v.persona)}</span><span class="tag ch">${CH_ICON[v.channel] ?? ""} ${esc(v.source)}</span><span class="tag">${esc(v.device)} · ${esc(v.browser)} · ${esc(v.os)}</span>${v.same_day > 1 ? `<span class="tag" data-tip="Same visitor id made ${v.same_day} visits today">visitor ${esc(v.visitor)} · ${v.same_day} visits</span>` : ""}</div>
    <div class="v-path">${pathStr} ${end}</div>
    <div class="v-num"><b>${dur(v.active_ms)}</b><span class="tiny muted">${v.pages} page${v.pages === 1 ? "" : "s"} · ${new Date(v.started).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span></div>
  </div>`;
}

// ───────────────────────── Visit drawer ─────────────────────────
async function openVisit(sid: string) {
  const dr = $("#drawer");
  dr.hidden = false;
  requestAnimationFrame(() => dr.classList.add("open"));
  $("#drawer-body").innerHTML = `<div class="loading">Loading visit…</div>`;
  const r = await api<Row>("visit", { sid }).catch(() => null);
  if (!r) { $("#drawer-body").innerHTML = `<p class="empty">Couldn't load this visit.</p>`; return; }
  const v = r.visit;
  const clicksBy = new Map<number, Row[]>();
  for (const c of r.clicks) { const a = clicksBy.get(c.view_id) ?? []; a.push(c); clicksBy.set(c.view_id, a); }
  const evBy = (path: string, a: number, b: number) => (r.events as Row[]).filter((e) => e.path === path && e.ts >= a && e.ts < b);
  const facts: [string, string][] = [
    ["Location", `${flag(v.country)} ${[v.city, v.region, countryName(v.country)].filter(Boolean).join(", ")}`],
    ["Network", v.asorg ?? "—"], ["Time zone", v.tz ?? "—"], ["Language", v.lang ?? "—"],
    ["Device", `${v.device} · ${v.browser} · ${v.os}`], ["Screen", `${v.screen ?? "—"}${v.vw ? ` (window ${v.vw}px wide)` : ""}`], ["Theme", v.theme ?? "—"],
    ["Came from", `${CH_ICON[v.channel] ?? ""} ${v.source}${v.ref_host ? ` · ${v.ref_host}${v.ref_path ?? ""}` : ""}`],
    ["Campaign", v.utm_campaign ? `${v.utm_campaign} (${v.utm_source ?? "?"} / ${v.utm_medium ?? "?"})` : "—"],
    ["Reader type", v.persona], ["Visitor id (today only)", v.visitor],
  ];
  const views = r.views as Row[];
  $("#drawer-body").innerHTML = `
    <div class="d-head"><span class="v-flag big">${flag(v.country)}</span><div><h2>${esc(v.city ?? countryName(v.country))}</h2><p class="muted">${new Date(v.started).toLocaleString()} · ${dur(v.active_ms)} engaged · ${v.pages} pages · deepest scroll ${v.max_scroll}%</p></div></div>
    <div class="d-stats"><div><b>${dur(v.last - v.started)}</b><span>on site</span></div><div><b>${dur(v.active_ms)}</b><span>engaged</span></div><div><b>${v.pages}</b><span>pages</span></div><div class="${v.aff_clicks ? "pt" : ""}"><b>${v.aff_clicks}</b><span>partner clicks</span></div><div><b>${v.events}</b><span>interactions</span></div></div>
    <dl class="facts">${facts.map(([k, x]) => `<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join("")}</dl>
    <h3 class="lbl">Timeline</h3>
    <ol class="timeline">
      <li class="t-in"><span class="t-time">${new Date(v.started).toLocaleTimeString()}</span><b>Arrived</b> from ${esc(v.source)}${v.ref_host ? ` <span class="muted">(${esc(v.ref_host + (v.ref_path ?? ""))})</span>` : ""}</li>
      ${views.map((x, i) => {
        const end = views[i + 1]?.ts ?? v.last;
        const cs = clicksBy.get(x.id) ?? [];
        const evs = evBy(x.path, x.ts, end + 1);
        return `<li><span class="t-time">${new Date(x.ts).toLocaleTimeString()}</span><div><b>${esc(x.title || x.path)}</b> <a class="pl tiny" href="${esc(x.path)}" target="_blank" rel="noopener">${esc(x.path)}</a>
          <div class="t-bar"><span class="tag">${dur(x.active_ms)} engaged</span><span class="meter" data-tip="Scrolled ${x.scroll}% of the page"><span style="width:${x.scroll}%"></span></span><span class="tiny muted">${x.scroll}%</span></div>
          ${cs.length || evs.length ? `<ul class="t-ev">${cs.map((c) => `<li class="${c.kind}">${c.kind === "aff" ? `💰 Clicked <b>${esc(partnerName(c.target))}</b>` : c.kind === "out" ? `↗ Left for <b>${esc(c.target)}</b>` : c.kind === "in" ? `→ Clicked “${esc(c.label || c.target)}”` : `· Tapped ${esc(c.label || c.target)}`} <span class="muted">${esc(placeName(c.place))}</span></li>`).join("")}${evs.map((e) => `<li class="ev">✓ ${esc(e.name)}${e.value ? `: ${esc(e.value)}` : ""}</li>`).join("")}</ul>` : ""}</div></li>`;
      }).join("")}
      <li class="t-out"><span class="t-time">${new Date(v.last).toLocaleTimeString()}</span><b>${v.aff_clicks ? "Went to a partner" : v.out_clicks ? "Left via a link" : "Left"}</b> from ${esc(v.exit)}</li>
    </ol>
    ${r.sameDay.length ? `<h3 class="lbl">Same visitor, other visits today</h3><ul class="same">${(r.sameDay as Row[]).map((o) => `<li data-sid="${esc(o.sid)}" role="button" tabindex="0">${new Date(o.started).toLocaleTimeString()} · landed on ${esc(o.entry)} · ${o.pages} pages${o.aff_clicks ? ` · <b class="pt">💰 ${o.aff_clicks}</b>` : ""}</li>`).join("")}</ul>` : ""}`;
}
function closeDrawer() { const dr = $("#drawer"); dr.classList.remove("open"); setTimeout(() => (dr.hidden = true), 200); }
$("#drawer-x").addEventListener("click", closeDrawer);
$("#drawer").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeDrawer(); });

// ───────────────────────── Live ─────────────────────────
let liveTimer = 0;
function stopLive() { clearInterval(liveTimer); liveTimer = 0; }
async function renderLive() {
  view.innerHTML = `<div class="grid">
    <div class="card s4 livebig"><div class="c-b"><span class="lbl">On the site now</span><b id="l-n">—</b><span class="muted tiny">Active in the last 5 minutes</span><div id="l-min"></div><span class="muted tiny">Page views per minute, last hour</span></div></div>
    ${card("Live map", `<div id="l-map"></div>`, { span: 8, sub: "Last 30 minutes · gold = clicked a partner" })}
    ${card("Live feed", `<ol id="l-feed" class="feedl"></ol>`, { span: 7, sub: "Every page view, newest first" })}
    ${card("Partner clicks, last 24 hours", `<ol id="l-aff" class="feedl"></ol>`, { span: 5 })}
  </div>`;
  const tick = async () => {
    const r = await api<Row>("live").catch(() => null);
    if (!r || state.tab !== "live") return;
    $("#l-n").textContent = fmt(r.active);
    $("#live-badge").textContent = String(r.active);
    const mins = new Map((r.minutes as Row[]).map((m) => [Number(m.t), m.n]));
    const now = Math.floor(r.now / 60000) * 60000;
    const vals = Array.from({ length: 60 }, (_, i) => mins.get(now - (59 - i) * 60000) ?? 0);
    const mx = Math.max(1, ...vals);
    $("#l-min").innerHTML = `<div class="minbars">${vals.map((v, i) => `<span style="height:${(v / mx) * 100}%" data-tip="${60 - i} min ago · ${v} views"></span>`).join("")}</div>`;
    const seen = new Set<string>();
    const pulse = (r.feed as Row[]).filter((f) => f.lat != null && !seen.has(f.sid) && seen.add(f.sid)).map((f) => ({ lat: f.lat, lon: f.lon, label: `${flag(f.country)} ${f.city ?? ""} · ${f.path}`, hot: f.aff_clicks > 0 }));
    $("#l-map").innerHTML = worldMap([], [], { pulse });
    $("#l-feed").innerHTML = (r.feed as Row[]).map((f) => `<li data-sid="${esc(f.sid)}" role="button" tabindex="0"><span class="t-time">${ago(f.ts, r.now)}</span><span>${flag(f.country)}</span><b>${esc(f.path)}</b><span class="muted tiny">${esc(f.city ?? "")} · ${esc(f.device)} · ${CH_ICON[f.channel] ?? ""} ${esc(f.source)}${f.seq > 1 ? ` · page ${f.seq}` : ""}</span>${f.aff_clicks ? `<b class="pt">💰</b>` : ""}</li>`).join("") || `<p class="empty">Quiet right now.</p>`;
    $("#l-aff").innerHTML = (r.aff as Row[]).map((a) => `<li><span class="t-time">${ago(a.ts, r.now)}</span><b class="pt">💰 ${esc(partnerName(a.target))}</b><span class="muted tiny">${flag(a.country)} ${esc(a.city ?? "")} · ${esc(a.path)} · ${esc(placeName(a.place))}</span></li>`).join("") || `<p class="empty">No partner clicks in the last 24 hours.</p>`;
  };
  await tick();
  liveTimer = window.setInterval(tick, 10_000);
}

// ───────────────────────── Click maps ─────────────────────────
const cm = { path: "/", device: "desktop", mode: "heat" as "heat" | "dots" | "scroll" };
async function renderClickmap() {
  const pages = (state.data?.pages as Row[] | undefined)?.map((p) => p.path) ?? ["/"];
  if (!pages.includes(cm.path)) pages.unshift(cm.path);
  view.innerHTML = `<div class="card s12"><div class="c-h"><h3>Click map</h3>
    <div class="vtools"><select id="cm-path">${pages.map((p) => `<option ${p === cm.path ? "selected" : ""}>${esc(p)}</option>`).join("")}</select>
    <select id="cm-dev">${["desktop", "tablet", "mobile"].map((x) => `<option ${x === cm.device ? "selected" : ""}>${x}</option>`).join("")}</select>
    <select id="cm-mode"><option value="heat">Heat</option><option value="dots">Dots by type</option><option value="scroll">Scroll reach</option></select></div></div>
    <div class="c-b cm-wrap"><div class="cm-stage" id="cm-stage"><iframe id="cm-frame" title="Page preview" sandbox="allow-same-origin allow-scripts"></iframe><canvas id="cm-canvas"></canvas></div>
    <div class="cm-side"><div class="lbl">Most clicked</div><div id="cm-top"></div><div class="cm-key"><span><i style="background:${C.amber}"></i>partner</span><span><i style="background:${C.mint}"></i>internal link</span><span><i style="background:${C.sky}"></i>outbound</span><span><i style="background:${C.coral}"></i>non-link (dead click)</span></div></div></div></div>`;
  $<HTMLSelectElement>("#cm-mode").value = cm.mode;
  $("#cm-path").addEventListener("change", (e) => { cm.path = (e.target as HTMLSelectElement).value; renderClickmap(); });
  $("#cm-dev").addEventListener("change", (e) => { cm.device = (e.target as HTMLSelectElement).value; renderClickmap(); });
  $("#cm-mode").addEventListener("change", (e) => { cm.mode = (e.target as HTMLSelectElement).value as typeof cm.mode; renderClickmap(); });
  const width = cm.device === "mobile" ? 390 : cm.device === "tablet" ? 820 : 1440;
  const stage = $("#cm-stage"), frame = $<HTMLIFrameElement>("#cm-frame"), canvas = $<HTMLCanvasElement>("#cm-canvas");
  const data = await api<{ points: Row[]; scroll: Row[] }>("clicks", { path: cm.path, device: cm.device }).catch(() => ({ points: [], scroll: [] }));
  const top = new Map<string, { n: number; k: string }>();
  for (const p of data.points) { const key = p.l || p.t || "(unlabelled)"; const e = top.get(key) ?? { n: 0, k: p.k }; e.n++; top.set(key, e); }
  $("#cm-top").innerHTML = bars([...top].sort((a, b) => b[1].n - a[1].n).slice(0, 15).map(([k, e]) => ({ k, label: `${e.k === "aff" ? "💰 " : e.k === "out" ? "↗ " : e.k === "el" ? "· " : ""}${k}`, v: e.n })), { empty: "No clicks recorded on this page for this device yet." });
  frame.style.width = `${width}px`;
  frame.src = `${cm.path}${cm.path.includes("?") ? "&" : "?"}admin-preview=1`;
  frame.onload = () => {
    const doc = frame.contentDocument;
    const h = Math.min(30000, doc?.documentElement.scrollHeight ?? 4000);
    frame.style.height = `${h}px`;
    const scale = Math.min(1, (stage.clientWidth - 2) / width);
    stage.style.height = `${h * scale}px`;
    frame.style.transform = canvas.style.transform = `scale(${scale})`;
    canvas.width = width; canvas.height = h;
    canvas.style.width = `${width}px`; canvas.style.height = `${h}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, width, h);
    if (cm.mode === "scroll") {
      const total = data.scroll.reduce((a: number, r: Row) => a + r.n, 0) || 1;
      for (let b = 0; b <= 100; b += 10) {
        const reached = data.scroll.filter((r: Row) => r.b >= b).reduce((a: number, r: Row) => a + r.n, 0) / total;
        const y0 = (b / 100) * h, y1 = ((b + 10) / 100) * h;
        ctx.fillStyle = `rgba(${Math.round(255 * (1 - reached))},${Math.round(160 * reached + 60)},120,0.28)`;
        ctx.fillRect(0, y0, width, y1 - y0);
        ctx.fillStyle = "#fff"; ctx.font = "600 22px system-ui"; ctx.fillText(`${Math.round(reached * 100)}% reach ${b}%`, 16, y0 + 30);
      }
      return;
    }
    const pts = data.points.map((p: Row) => ({ x: (p.x / 1000) * width, y: p.h ? (p.y / p.h) * h : p.y, k: p.k }));
    if (cm.mode === "dots") {
      const col: Record<string, string> = { aff: C.amber, in: C.mint, out: C.sky, el: C.coral };
      for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fillStyle = col[p.k] ?? C.ink; ctx.globalAlpha = 0.75; ctx.fill(); }
      return;
    }
    // Heat: accumulate soft blobs into alpha, then colorize.
    const off = document.createElement("canvas"); off.width = width; off.height = h;
    const o = off.getContext("2d")!;
    const R = 34;
    for (const p of pts) { const g = o.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, "rgba(0,0,0,0.22)"); g.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = g; o.fillRect(p.x - R, p.y - R, R * 2, R * 2); }
    const img = o.getImageData(0, 0, width, h);
    const ramp = (a: number): [number, number, number] => a < 0.33 ? [47, 211, 172] : a < 0.66 ? [242, 180, 65] : [255, 90, 80];
    for (let i = 0; i < img.data.length; i += 4) {
      const a = img.data[i + 3] / 255;
      if (!a) continue;
      const [r, g, b] = ramp(a);
      img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = Math.min(220, 60 + a * 255);
    }
    ctx.putImageData(img, 0, 0);
  };
}

// ───────────────────────── start ─────────────────────────
async function start() {
  const me = await fetch("/api/admin/me").then((r) => r.json()).catch(() => null);
  if (!me?.admin) {
    showLogin(me && !me.configured ? "No admin password is set yet. Add ADMIN_PASSWORD (12+ characters) in Cloudflare Pages settings, then sign in." : undefined);
    return;
  }
  $("#login").hidden = true;
  $("#app").hidden = false;
  readHash();
  if (!me.db) {
    $("#notice").hidden = false;
    $("#notice").innerHTML = "<b>No database is connected yet.</b> Bind a D1 database named <code>DB</code> to the Pages project; visits start recording right away.";
  }
  await reload();
  // Keep the live badge fresh everywhere.
  setInterval(() => { if (state.tab !== "live") api<Row>("live").then((r) => ($("#live-badge").textContent = String(r.active))).catch(() => {}); }, 30_000);
}
void start();
