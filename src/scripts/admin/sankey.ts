/** Journey flow: where visits go, step by step, ending at a partner, another site, or leaving. */
import { sankey, sankeyLinkHorizontal, sankeyJustify } from "d3-sankey";
import { C, esc, fmt, pct } from "./charts";

export interface Flow { s: number; a: string; b: string; n: number }

const label = (k: string) =>
  k.startsWith("partner:") ? `💰 ${k.slice(8)}` : k.startsWith("out:") ? `↗ ${k.slice(4)}` : k === "exit" ? "⎋ Left" : k === "*other" ? "Other pages" : k;
const kindOf = (k: string) => (k.startsWith("partner:") ? "partner" : k.startsWith("out:") ? "out" : k === "exit" ? "exit" : k === "*other" ? "other" : "page");
const COLOR: Record<string, string> = { partner: C.amber, out: C.sky, exit: "#55625d", other: "#3e4a46", page: C.mint };

export function journey(host: HTMLElement, flows: Flow[], steps = 4, perStep = 7) {
  const rows = flows.filter((f) => f.s <= steps);
  if (!rows.length) { host.innerHTML = `<p class="empty">No journeys in this range yet.</p>`; return; }
  // Keep the busiest pages in each column; fold the rest into "Other pages".
  const keep = new Map<number, Set<string>>();
  for (let s = 1; s <= steps + 1; s++) {
    const tot = new Map<string, number>();
    for (const f of rows) {
      if (f.s === s) tot.set(f.a, (tot.get(f.a) ?? 0) + f.n);
      if (f.s + 1 === s && kindOf(f.b) === "page") tot.set(f.b, (tot.get(f.b) ?? 0) + f.n);
    }
    keep.set(s, new Set([...tot].sort((a, b) => b[1] - a[1]).slice(0, perStep).map(([k]) => k)));
  }
  const nodeId = (s: number, k: string) => {
    const kind = kindOf(k);
    if (kind !== "page") return kind === "partner" || kind === "out" ? `T|${k}` : `${kind}|${s}`; // terminals are shared
    return `${s}|${keep.get(s)?.has(k) ? k : "*other"}`;
  };
  const links = new Map<string, number>();
  for (const f of rows) {
    const src = nodeId(f.s, f.a);
    // Continuing beyond the last step is shown as "continues".
    const dst = f.s === steps && kindOf(f.b) === "page" ? `more|${steps + 1}` : nodeId(f.s + 1, f.b);
    const key = `${src}→${dst}`;
    links.set(key, (links.get(key) ?? 0) + f.n);
  }
  const names = new Set<string>();
  for (const k of links.keys()) k.split("→").forEach((x) => names.add(x));
  const nodes = [...names].map((id) => ({ id }));
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const W = Math.max(700, host.clientWidth || 1000), H = Math.max(420, Math.min(720, 60 + nodes.length * 22));
  const gen = sankey<{ id: string }, { source: number; target: number; value: number }>()
    .nodeWidth(12).nodePadding(12).nodeAlign(sankeyJustify).extent([[1, 8], [W - 150, H - 8]]);
  let graph;
  try {
    graph = gen({ nodes: nodes.map((n) => ({ ...n })), links: [...links].map(([k, v]) => { const [a, b] = k.split("→"); return { source: idx.get(a)!, target: idx.get(b)!, value: v }; }) });
  } catch {
    host.innerHTML = `<p class="empty">Not enough data to draw journeys.</p>`;
    return;
  }
  const text = (id: string) => {
    const [p, ...rest] = id.split("|");
    const k = rest.join("|");
    if (p === "more") return "… continues";
    if (p === "exit") return "⎋ Left";
    if (p === "other") return "Other pages";
    if (p === "T") return label(k);
    return label(k);
  };
  const kindId = (id: string) => (id.startsWith("T|partner:") ? "partner" : id.startsWith("T|out:") ? "out" : id.startsWith("exit|") ? "exit" : id.startsWith("more|") ? "other" : id.includes("*other") ? "other" : "page");
  const total = (graph.nodes as any[]).filter((n) => n.id.startsWith("1|")).reduce((a, n) => a + n.value, 0);
  const lp = sankeyLinkHorizontal();
  const linksSvg = (graph.links as any[]).map((l) => {
    const k = kindId(l.target.id);
    return `<path d="${lp(l)}" stroke="${k === "partner" ? C.amber : k === "out" ? C.sky : k === "exit" ? "#55625d" : C.mint}" stroke-width="${Math.max(1, l.width)}" class="s-link ${k}" data-tip="${esc(`${text(l.source.id)} → ${text(l.target.id)} · ${fmt(l.value)} (${pct(l.value, l.source.value)} of ${text(l.source.id)})`)}"/>`;
  }).join("");
  const nodesSvg = (graph.nodes as any[]).map((n) => {
    const k = kindId(n.id);
    return `<g><rect x="${n.x0}" y="${n.y0}" width="${n.x1 - n.x0}" height="${Math.max(1, n.y1 - n.y0)}" rx="2" fill="${COLOR[k]}" data-tip="${esc(`${text(n.id)} · ${fmt(n.value)}${n.id.startsWith("1|") ? ` (${pct(n.value, total)} of entries)` : ""}`)}"/><text x="${n.x1 + 6}" y="${(n.y0 + n.y1) / 2 + 4}" class="s-t ${k}">${esc(text(n.id))} <tspan class="s-n">${fmt(n.value)}</tspan></text></g>`;
  }).join("");
  const cols = Array.from({ length: steps }, (_, i) => `<text x="${8 + (i * (W - 150 - 13)) / steps}" y="0" class="ax" dy="-2">${i === 0 ? "LANDED ON" : `STEP ${i + 1}`}</text>`).join("");
  host.innerHTML = `<svg class="sankey" viewBox="0 -14 ${W} ${H + 14}" width="100%">${cols}${linksSvg}${nodesSvg}</svg>`;
}
