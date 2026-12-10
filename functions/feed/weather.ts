import { listReports, type KV } from "../../src/lib/weatherStore";
import { lines, weekLabel } from "../../src/lib/weather";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const onRequestGet: PagesFunction<{ WEATHER?: KV }> = async ({ env }) => {
  const reports = env.WEATHER ? await listReports(env.WEATHER, 20) : [];
  const items = reports
    .map((r) => `<item><title>${esc(`${r.headline} (${weekLabel(r)})`)}</title><link>https://ethfi.xyz/weather#${r.week}</link><guid isPermaLink="false">ethfi-weather-${r.week}</guid><pubDate>${new Date(r.generatedAt).toUTCString()}</pubDate><description>${esc(lines(r).join(" "))}</description></item>`)
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ethfi network weather</title><link>https://ethfi.xyz/weather</link><description>A weekly, plain-English summary of Ethereum network conditions.</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=1800" } });
};
