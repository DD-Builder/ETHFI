import { getCollection } from "astro:content";

export async function GET() {
  const guides = await getCollection("guides");
  const paths = ["/", "/gas", "/weather", "/glossary", "/convert", "/yields", "/rates", "/staking-tokens", "/staking-queue", "/wallets", "/guides", ...guides.map((g) => `/guides/${g.id}`),
    "/widget", "/atis", "/about", "/how-we-earn", "/disclaimer", "/privacy", "/domain"];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>https://ethfi.xyz${p === "/" ? "/" : p}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "content-type": "application/xml" } });
}
