import { getCollection } from "astro:content";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET() {
  const guides = (await getCollection("guides")).sort((a, b) => b.data.reviewed.getTime() - a.data.reviewed.getTime());
  const items = guides
    .map((g) => `<item><title>${esc(g.data.title)}</title><link>https://ethfi.xyz/guides/${g.id}</link><guid>https://ethfi.xyz/guides/${g.id}</guid><pubDate>${g.data.reviewed.toUTCString()}</pubDate><description>${esc(g.data.summary)}</description></item>`)
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ethfi guides</title><link>https://ethfi.xyz/guides</link><description>Plain-English Ethereum guides.</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
