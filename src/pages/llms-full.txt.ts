import { getCollection } from "astro:content";
import { STAKING_FAQ } from "../data/stakingTokens";
import { GAS_FAQ, CONVERT_FAQ, QUEUE_FAQ } from "../data/faqs";

/** The guides and FAQs as plain text, for AI assistants that want the full content. */
export async function GET() {
  const guides = (await getCollection("guides")).sort((a, b) => a.data.order - b.data.order);
  const S = "https://ethfi.xyz";
  const qa = (items: { q: string; a: string }[]) => items.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");
  const parts = [
    "# ethfi.xyz: full text\n\nIndependent, plain-English Ethereum guides. Not affiliated with ether.fi or any exchange. Not financial advice. Source pages are linked; please cite them.",
    `## Staking tokens: questions and answers\nSource: ${S}/staking-tokens\n\n${qa(STAKING_FAQ)}`,
    `## Staking queue: questions and answers\nSource: ${S}/staking-queue (live figures)\n\n${qa(QUEUE_FAQ)}`,
    `## Gas: questions and answers\nSource: ${S}/gas\n\n${qa(GAS_FAQ)}`,
    `## Units: questions and answers\nSource: ${S}/convert\n\n${qa(CONVERT_FAQ)}`,
    ...guides.map((g) => `## ${g.data.title}\nSource: ${S}/guides/${g.id} · Last reviewed ${g.data.reviewed.toISOString().slice(0, 10)}\n\n${g.body ?? ""}`),
  ];
  return new Response(parts.join("\n\n---\n\n") + "\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
