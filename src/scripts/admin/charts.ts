/** Small SVG chart kit for the admin dashboard. Every function returns markup or fills a host element. */

export const C = {
  mint: "#2fd3ac", mint2: "#12b593", amber: "#f2b441", coral: "#ff8a65", sky: "#6cb8ff", violet: "#b294ff", rose: "#ff6f91",
  ink: "#e7eeeb", ink2: "#a9b6b1", soft: "#71807a", hair: "rgba(231,238,235,.09)", grid: "rgba(231,238,235,.06)",
};
export const PALETTE = [C.mint, C.amber, C.sky, C.coral, C.violet, C.rose, "#7bdff2", "#c3e88d", "#f78c6c", "#89ddff", "#ffcb6b", "#a3be8c"];

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const fmt = (n: number, d = 0) => (Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }) : "—");
export const compact = (n: number) => (Math.abs(n) >= 1e6 ? fmt(n / 1e6, 1) + "M" : Math.abs(n) >= 1e4 ? fmt(n / 1e3, 1) + "k" : fmt(n));
export const pct = (a: number, b: number, d = 1) => (b > 0 ? fmt((a / b) * 100, d) + "%" : "—");
export function dur(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "0s";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}
export function ago(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
export const flag = (cc?: string | null) =>
  cc && /^[A-Z]{2}$/.test(cc) && cc !== "XX" && cc !== "T1" ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🏳️";
const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
export const countryName = (cc?: string | null) => {
  if (!cc) return "Unknown";
  try { return regionNames?.of(cc) ?? cc; } catch { return cc; }
};

/** A number tile: big value, delta against the previous period, and a sparkline. */
export function kpi(label: string, value: string, now: number, prev: number | undefined, spark: number[], opts: { invert?: boolean; color?: string; tip?: string } = {}) {
  let delta = "";
  if (prev !== undefined && Number.isFinite(prev) && prev > 0) {
    const d = ((now - prev) / prev) * 100;
    const good = opts.invert ? d < 0 : d > 0;
    delta = `<span class="delta ${Math.abs(d) < 0.5 ? "flat" : good ? "up" : "down"}">${d > 0 ? "▲" : d < 0 ? "▼" : "■"} ${fmt(Math.abs(d), Math.abs(d) < 10 ? 1 : 0)}%</span>`;
  } else if (prev === 0 && now > 0) delta = `<span class="delta up">new</span>`;
  return `<div class="kpi" ${opts.tip ? `data-tip="${esc(opts.tip)}"` : ""}><span class="k-l">${esc(label)}</span><span class="k-v">${value}</span>${delta}${sparkline(spark, opts.color ?? C.mint)}</div>`;
}

export function sparkline(v: number[], color = C.mint, w = 120, h = 28): string {
  if (v.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}"></svg>`;
  const max = Math.max(...v, 1), min = Math.min(...v, 0);
  const x = (i: number) => (i / (v.length - 1)) * w;
  const y = (n: number) => h - 2 - ((n - min) / (max - min || 1)) * (h - 4);
  const d = v.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(n).toFixed(1)}`).join("");
  const id = `g${Math.random().toString(36).slice(2, 8)}`;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
}

export interface Series { name: string; color: string; values: number[]; axis?: "left" | "right"; bars?: boolean }

/** Time series with a hover crosshair. Bars and lines can share the chart; a right axis is optional. */
export function timeChart(host: HTMLElement, times: number[], series: Series[], labelFor: (t: number) => string, opts: { stack?: boolean } = {}) {
  const W = Math.max(320, host.clientWidth || 900), H = 280, P = { l: 46, r: series.some((s) => s.axis === "right") ? 46 : 14, t: 14, b: 28 };
  const iw = W - P.l - P.r, ih = H - P.t - P.b;
  const n = times.length;
  const stackTot = opts.stack ? times.map((_, i) => series.reduce((a, s) => a + (s.values[i] ?? 0), 0)) : [];
  const maxL = niceMax(Math.max(1, ...(opts.stack ? stackTot : series.filter((s) => s.axis !== "right").flatMap((s) => s.values))));
  const maxR = niceMax(Math.max(1, ...series.filter((s) => s.axis === "right").flatMap((s) => s.values)));
  const x = (i: number) => P.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const bw = Math.max(2, Math.min(22, (iw / Math.max(n, 1)) * 0.55));
  const yL = (v: number) => P.t + ih - (v / maxL) * ih;
  const yR = (v: number) => P.t + ih - (v / maxR) * ih;
  let g = "";
  for (let i = 0; i <= 4; i++) {
    const yy = P.t + (ih * i) / 4;
    g += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" stroke="${C.grid}"/>`;
    g += `<text x="${P.l - 8}" y="${yy + 4}" text-anchor="end" class="ax">${compact(maxL * (1 - i / 4))}</text>`;
    if (P.r > 20) g += `<text x="${W - P.r + 8}" y="${yy + 4}" class="ax" fill="${C.amber}">${compact(maxR * (1 - i / 4))}</text>`;
  }
  const step = Math.max(1, Math.ceil(n / 8));
  for (let i = 0; i < n; i += step) g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="ax">${esc(labelFor(times[i]))}</text>`;
  const base = times.map(() => 0);
  for (const s of series) {
    const y = s.axis === "right" ? yR : yL;
    if (opts.stack) {
      s.values.forEach((v, i) => { if (v > 0) { const top = base[i] + v; g += `<rect x="${x(i) - bw / 2}" y="${yL(top)}" width="${bw}" height="${yL(base[i]) - yL(top)}" fill="${s.color}" opacity=".9"/>`; base[i] = top; } });
      continue;
    }
    if (s.bars) {
      s.values.forEach((v, i) => { if (v > 0) g += `<rect x="${x(i) - bw / 2}" y="${y(v)}" width="${bw}" height="${P.t + ih - y(v)}" rx="2" fill="${s.color}" opacity=".85"/>`; });
      continue;
    }
    const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    const id = `tg${Math.random().toString(36).slice(2, 8)}`;
    if (pts.length > 1) {
      g += `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".22"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs>`;
      g += `<path d="M${pts.join("L")}L${x(n - 1)},${P.t + ih}L${x(0)},${P.t + ih}Z" fill="url(#${id})"/>`;
      g += `<path class="draw" d="M${pts.join("L")}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round"/>`;
    } else if (pts.length === 1) g += `<circle cx="${x(0)}" cy="${y(s.values[0])}" r="3" fill="${s.color}"/>`;
  }
  host.innerHTML = `<svg class="tchart" viewBox="0 0 ${W} ${H}" width="100%" height="${H}">${g}<line class="xh" x1="0" x2="0" y1="${P.t}" y2="${P.t + ih}" stroke="${C.ink2}" stroke-dasharray="3 3" opacity="0"/><rect class="hit" x="${P.l}" y="${P.t}" width="${iw}" height="${ih}" fill="transparent"/></svg>`;
  const svg = host.querySelector("svg")!, xh = svg.querySelector<SVGLineElement>(".xh")!, hit = svg.querySelector(".hit")!;
  hit.addEventListener("mousemove", (e) => {
    const r = svg.getBoundingClientRect();
    const px = ((e as MouseEvent).clientX - r.left) * (W / r.width);
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - P.l) / iw) * (n - 1))));
    xh.setAttribute("x1", String(x(i))); xh.setAttribute("x2", String(x(i))); xh.setAttribute("opacity", "1");
    tip.show(e as MouseEvent, `<b>${esc(labelFor(times[i]))}</b>${series.map((s) => `<div><i style="background:${s.color}"></i>${esc(s.name)} <b>${fmt(s.values[i], s.values[i] % 1 ? 1 : 0)}</b></div>`).join("")}`);
  });
  hit.addEventListener("mouseleave", () => { xh.setAttribute("opacity", "0"); tip.hide(); });
}

export function niceMax(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

export interface BarRow { k: string; label?: string; v: number; sub?: number; note?: string; filter?: [string, string]; href?: string; icon?: string }

/** Ranked horizontal bars; `sub` draws a highlighted share inside (e.g. visits that clicked a partner). */
export function bars(rows: BarRow[], opts: { color?: string; subColor?: string; subLabel?: string; total?: number; max?: number; empty?: string } = {}) {
  if (!rows.length) return `<p class="empty">${esc(opts.empty ?? "No data in this range yet.")}</p>`;
  const max = opts.max ?? Math.max(...rows.map((r) => r.v), 1);
  const total = opts.total ?? rows.reduce((a, r) => a + r.v, 0);
  return `<ol class="bars">${rows.map((r) => {
    const w = (r.v / max) * 100, sw = r.sub ? (r.sub / max) * 100 : 0;
    const attrs = r.filter ? `data-filter="${esc(r.filter[0])}" data-value="${esc(r.filter[1])}" tabindex="0" role="button"` : "";
    return `<li ${attrs} data-tip="${esc(`${r.label ?? r.k}: ${fmt(r.v)} (${pct(r.v, total)})${r.sub !== undefined ? ` · ${opts.subLabel ?? "converted"} ${fmt(r.sub)} (${pct(r.sub, r.v)})` : ""}${r.note ? ` · ${r.note}` : ""}`)}">
      <span class="b-fill" style="width:${w}%;background:${opts.color ?? "rgba(47,211,172,.16)"}"></span>
      ${sw ? `<span class="b-sub" style="width:${sw}%;background:${opts.subColor ?? "rgba(242,180,65,.55)"}"></span>` : ""}
      <span class="b-k">${r.icon ? `<span class="b-i">${r.icon}</span>` : ""}${esc(r.label ?? r.k)}</span>
      <span class="b-v">${fmt(r.v)}${r.note ? `<em>${esc(r.note)}</em>` : ""}</span>
    </li>`;
  }).join("")}</ol>`;
}

/** Donut with a legend. */
export function donut(rows: { k: string; v: number; filter?: [string, string] }[], center = "") {
  const total = rows.reduce((a, r) => a + r.v, 0);
  if (!total) return `<p class="empty">No data in this range yet.</p>`;
  let a0 = -Math.PI / 2, paths = "";
  const R = 62, r0 = 42, cx = 70, cy = 70;
  rows.forEach((r, i) => {
    const a1 = a0 + (r.v / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (a: number, rad: number) => `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`;
    const d = rows.length === 1 ? `M${cx},${cy - R}A${R},${R} 0 1 1 ${cx - 0.01},${cy - R}L${cx - 0.01},${cy - r0}A${r0},${r0} 0 1 0 ${cx},${cy - r0}Z` : `M${p(a0, R)}A${R},${R} 0 ${large} 1 ${p(a1, R)}L${p(a1, r0)}A${r0},${r0} 0 ${large} 0 ${p(a0, r0)}Z`;
    paths += `<path d="${d}" fill="${PALETTE[i % PALETTE.length]}" data-tip="${esc(`${r.k}: ${fmt(r.v)} (${pct(r.v, total)})`)}" ${r.filter ? `data-filter="${esc(r.filter[0])}" data-value="${esc(r.filter[1])}"` : ""}/>`;
    a0 = a1;
  });
  return `<div class="donut"><svg viewBox="0 0 140 140" width="140" height="140">${paths}<text x="70" y="68" text-anchor="middle" class="d-c">${esc(center || compact(total))}</text><text x="70" y="84" text-anchor="middle" class="ax">total</text></svg>
    <ul>${rows.map((r, i) => `<li ${r.filter ? `data-filter="${esc(r.filter[0])}" data-value="${esc(r.filter[1])}" role="button" tabindex="0"` : ""}><i style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(r.k)}<b>${pct(r.v, total, 0)}</b></li>`).join("")}</ul></div>`;
}

/** Weekday × hour heat grid. */
export function heatGrid(cells: { d: number; h: number; n: number }[]) {
  const m = new Map(cells.map((c) => [`${c.d}-${c.h}`, c.n]));
  const max = Math.max(1, ...cells.map((c) => c.n));
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let out = `<div class="heat"><span></span>${Array.from({ length: 24 }, (_, h) => `<span class="hh">${h % 3 === 0 ? h : ""}</span>`).join("")}`;
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    out += `<span class="hd">${days[d]}</span>`;
    for (let h = 0; h < 24; h++) {
      const n = m.get(`${d}-${h}`) ?? 0;
      const a = n ? 0.12 + 0.88 * Math.sqrt(n / max) : 0.04;
      out += `<span class="hc" style="background:rgba(47,211,172,${a.toFixed(3)})" data-tip="${days[d]} ${String(h).padStart(2, "0")}:00 · ${fmt(n)} visits"></span>`;
    }
  }
  return out + "</div>";
}

/** Vertical histogram with labels, optional highlighted share. */
export function histogram(rows: { k: string; v: number; sub?: number }[], color = C.mint) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  const total = rows.reduce((a, r) => a + r.v, 0);
  return `<div class="hist">${rows.map((r) => `<div class="hb" data-tip="${esc(`${r.k}: ${fmt(r.v)} (${pct(r.v, total)})${r.sub !== undefined ? ` · partner click ${pct(r.sub, r.v)}` : ""}`)}"><span class="hv">${pct(r.v, total, 0)}</span><span class="hbar" style="height:${(r.v / max) * 100}%;background:${color}">${r.sub ? `<span style="height:${(r.sub / Math.max(r.v, 1)) * 100}%"></span>` : ""}</span><span class="hk">${esc(r.k)}</span></div>`).join("")}</div>`;
}

/** Funnel with step-to-step conversion. */
export function funnel(steps: { k: string; v: number; note?: string }[]) {
  const top = Math.max(1, steps[0]?.v ?? 1);
  return `<ol class="funnel">${steps.map((s, i) => `<li><div class="f-bar" style="width:${Math.max(2, (s.v / top) * 100)}%"><span>${fmt(s.v)}</span></div><div class="f-k">${esc(s.k)}<em>${i ? `${pct(s.v, steps[i - 1].v)} of previous · ${pct(s.v, top)} of all` : "100%"}</em>${s.note ? `<small>${esc(s.note)}</small>` : ""}</div></li>`).join("")}</ol>`;
}

/** Sortable data table. */
export interface Col<T> { k: string; label: string; v: (r: T) => number | string; fmt?: (r: T) => string; num?: boolean; tip?: string }
export function table<T>(host: HTMLElement, rows: T[], cols: Col<T>[], opts: { sort?: string; desc?: boolean; onRow?: (r: T) => void; limit?: number; empty?: string } = {}) {
  let sortK = opts.sort ?? cols.find((c) => c.num)?.k ?? cols[0].k, desc = opts.desc ?? true;
  let limit = opts.limit ?? 50;
  const draw = () => {
    if (!rows.length) { host.innerHTML = `<p class="empty">${esc(opts.empty ?? "No data in this range yet.")}</p>`; return; }
    const col = cols.find((c) => c.k === sortK)!;
    const sorted = [...rows].sort((a, b) => {
      const x = col.v(a), y = col.v(b);
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return desc ? -c : c;
    });
    host.innerHTML = `<div class="tscroll"><table class="dt"><thead><tr>${cols.map((c) => `<th class="${c.num ? "n" : ""} ${c.k === sortK ? (desc ? "sd" : "sa") : ""}" data-k="${c.k}" ${c.tip ? `data-tip="${esc(c.tip)}"` : ""}>${esc(c.label)}</th>`).join("")}</tr></thead><tbody>${sorted.slice(0, limit).map((r, i) => `<tr data-i="${rows.indexOf(r)}" ${opts.onRow ? 'class="click"' : ""}>${cols.map((c) => `<td class="${c.num ? "n" : ""}">${c.fmt ? c.fmt(r) : esc(c.v(r))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${sorted.length > limit ? `<button class="more">Show all ${fmt(sorted.length)}</button>` : ""}`;
    host.querySelectorAll<HTMLElement>("th").forEach((th) => th.addEventListener("click", () => { const k = th.dataset.k!; if (k === sortK) desc = !desc; else { sortK = k; desc = true; } draw(); }));
    host.querySelector(".more")?.addEventListener("click", () => { limit = Infinity; draw(); });
    if (opts.onRow) host.querySelectorAll<HTMLElement>("tbody tr").forEach((tr) => tr.addEventListener("click", (e) => { if ((e.target as Element).closest("[data-filter],a")) return; opts.onRow!(rows[Number(tr.dataset.i)]); }));
  };
  draw();
}

/** One floating tooltip for the whole dashboard. Elements with data-tip get it automatically. */
export const tip = (() => {
  let el: HTMLDivElement | null = null;
  const get = () => (el ??= Object.assign(document.body.appendChild(document.createElement("div")), { className: "tip" }));
  const show = (e: MouseEvent, html: string) => {
    const t = get();
    t.innerHTML = html;
    t.style.opacity = "1";
    const r = t.getBoundingClientRect();
    t.style.left = `${Math.min(innerWidth - r.width - 12, e.clientX + 14)}px`;
    t.style.top = `${Math.max(8, e.clientY - r.height - 12)}px`;
  };
  const hide = () => { if (el) el.style.opacity = "0"; };
  if (typeof document !== "undefined") {
    document.addEventListener("mousemove", (e) => {
      const h = (e.target as Element)?.closest?.("[data-tip]") as HTMLElement | null;
      if (h && !h.closest(".tchart")) show(e, esc(h.dataset.tip!).replace(/ · /g, "<br>"));
      else if (!(e.target as Element)?.closest?.(".tchart .hit")) hide();
    });
  }
  return { show, hide };
})();
