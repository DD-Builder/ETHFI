/** Short, answer-first Q&As shown on pages and mirrored in FAQPage structured data. */
export type QA = { q: string; a: string };

export const faqJsonLd = (items: QA[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const GAS_FAQ: QA[] = [
  { q: "What is gas on Ethereum?", a: "Gas is the fee for using Ethereum. Every transaction uses a fixed amount of gas for the work it asks of the network, and you pay that amount times the current gas price, which is quoted in gwei." },
  { q: "How much does it cost to send ETH?", a: "A plain ETH transfer uses 21,000 gas. The cost is 21,000 times the gas price: at 1 gwei that is 0.000021 ETH. This page shows the live dollar cost." },
  { q: "When is Ethereum gas cheapest?", a: "Usually when the network is quiet, often overnight in the US and Europe and at weekends, but it changes. Check the live reading before a large or non-urgent transaction; the weekly network weather report shows the cheapest hours of the past week." },
  { q: "Why do gas fees go up and down?", a: "The base fee rises automatically when blocks are more than half full and falls when they are emptier, so fees follow demand. Layer 2 networks are much cheaper for everyday use." },
];

export const CONVERT_FAQ: QA[] = [
  { q: "How many gwei are in 1 ETH?", a: "1 ETH is 1,000,000,000 gwei (one billion). 1 gwei is 0.000000001 ETH." },
  { q: "How many wei are in 1 ETH?", a: "1 ETH is 1,000,000,000,000,000,000 wei (10 to the power of 18). Wei is the smallest unit of ETH." },
  { q: "How do I calculate an Ethereum transaction fee?", a: "Multiply the gas used by the gas price. For example, sending ETH uses 21,000 gas; at 2 gwei that is 42,000 gwei, or 0.000042 ETH." },
];
