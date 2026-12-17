import { getCollection } from "astro:content";

/** llms.txt (llmstxt.org): a plain map of the site for AI assistants and answer engines. */
export async function GET() {
  const guides = (await getCollection("guides")).sort((a, b) => a.data.order - b.data.order);
  const S = "https://ethfi.xyz";
  const body = `# ethfi.xyz

> Ethereum, plainly explained. An independent site with live network conditions (gas, fees, block load), staking yields with the risk of each, and plain-English guides for beginners. Independent: not affiliated with ether.fi or any exchange. Operated by Dinosaur Dog, LLC. Not financial advice.

Every live number shows its source and freshness; when a source fails the site says "Data unavailable" instead of guessing. Partner (affiliate) links are disclosed and marked; the staking table earns nothing. See ${S}/how-we-earn for disclosures, including the site owners' own financial interests.

## Live tools
- [Gas tracker](${S}/gas): live Ethereum base fee, cost to send ETH, tokens or swap in US dollars, and whether now is a good time to send
- [Network weather](${S}/weather): weekly summary of fees, cheapest hours, layer 2 blob traffic, beacon chain finality and the staking entry queue
- [Staking yields](${S}/yields): liquid staking and restaking tokens side by side with live APY, size and main risk
- [DeFi lending and borrowing rates](${S}/rates): live lend and borrow APY for ETH, USDC, USDT, DAI and USDS on Aave, Spark and Compound, plus the Sky savings rate; pool utilization and a liquidation-distance calculator
- [Unit converter and fee calculator](${S}/convert): exact ETH, gwei, wei and USD conversion; transaction cost from gas and gas price

## Explainers
- [Ethereum staking queue](${S}/staking-queue): live validator entry queue in ETH, estimated wait, two-week daily history; read hourly from a public beacon node
- [Staking tokens explained](${S}/staking-tokens): stETH, rETH, cbETH, weETH, ezETH and others; liquid staking vs restaking; rebasing vs value-accruing
- [Glossary](${S}/glossary): plain definitions of common Ethereum terms
- [Hardware wallets compared](${S}/wallets)

## Guides
${guides.map((g) => `- [${g.data.title}](${S}/guides/${g.id}): ${g.data.summary}`).join("\n")}

## About
- [About](${S}/about)
- [How we earn](${S}/how-we-earn): affiliate partners and the owners' financial interests
- [Disclaimer](${S}/disclaimer)
- [Full text of the guides](${S}/llms-full.txt)
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
