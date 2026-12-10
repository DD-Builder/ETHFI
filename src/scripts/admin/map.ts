/** World map: land from Natural Earth (110m), visits as glowing dots, cities as sized bubbles. */
import { geoNaturalEarth1, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/land-110m.json";
import { C, esc, fmt, pct, flag } from "./charts";

const W = 960, H = 470;
const projection = geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" } as any);
const path = geoPath(projection);
let base = "";
function land(): string {
  if (base) return base;
  const topo = world as any;
  const l = feature(topo, topo.objects.land) as any;
  base = `<path d="${path({ type: "Sphere" } as any)}" class="m-sphere"/><path d="${path(geoGraticule10())}" class="m-grat"/><path d="${path(l)}" class="m-land"/>`;
  return base;
}

export interface City { c: string; k: string; lat: number; lon: number; visits: number; conv: number; active?: number }
export interface Pt { lat: number; lon: number; n: number; conv: number }

export function worldMap(points: Pt[], cities: City[], opts: { pulse?: { lat: number; lon: number; label: string; hot?: boolean }[] } = {}): string {
  const maxC = Math.max(1, ...cities.map((c) => c.visits));
  // Gold marks cities that click partners more often than average.
  const avg = cities.reduce((a, c) => a + c.conv, 0) / Math.max(1, cities.reduce((a, c) => a + c.visits, 0));
  const dots = points.map((p) => {
    const xy = projection([p.lon, p.lat]);
    if (!xy) return "";
    return `<circle cx="${xy[0].toFixed(1)}" cy="${xy[1].toFixed(1)}" r="${Math.min(4, 1.2 + Math.log2(1 + p.n) * 0.6).toFixed(2)}" class="m-pt${p.conv ? " hot" : ""}"/>`;
  }).join("");
  const bubbles = cities.slice(0, 60).map((c) => {
    const xy = projection([c.lon, c.lat]);
    if (!xy) return "";
    const r = 3 + Math.sqrt(c.visits / maxC) * 18;
    return `<circle cx="${xy[0].toFixed(1)}" cy="${xy[1].toFixed(1)}" r="${r.toFixed(1)}" class="m-city${c.visits >= 3 && c.conv / c.visits > avg * 1.15 ? " hot" : ""}" data-tip="${esc(`${flag(c.c)} ${c.k}, ${c.c} · ${fmt(c.visits)} visits · partner click ${pct(c.conv, c.visits)}`)}" data-filter="city" data-value="${esc(c.k)}"/>`;
  }).join("");
  const pulses = (opts.pulse ?? []).map((p) => {
    const xy = projection([p.lon, p.lat]);
    if (!xy) return "";
    return `<g transform="translate(${xy[0].toFixed(1)},${xy[1].toFixed(1)})" data-tip="${esc(p.label)}"><circle r="4" class="m-live${p.hot ? " hot" : ""}"/><circle r="4" class="m-ring${p.hot ? " hot" : ""}"/></g>`;
  }).join("");
  return `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map of visits">${land()}${dots}${bubbles}${pulses}</svg>`;
}
export { C };
