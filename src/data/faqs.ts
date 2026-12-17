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

export const QUEUE_FAQ: QA[] = [
  { q: "How long is the Ethereum staking queue right now?", a: "This page shows the live figure: the ETH waiting to become active validators and a rough wait, read hourly from a public beacon node. The wait is the queue divided by the most the protocol lets in per epoch, so the real wait can be a little longer." },
  { q: "Why is there a queue to stake ETH?", a: "Ethereum limits how fast new stake can join, so the set of validators can't change suddenly. Since the Pectra upgrade the limit is counted in ETH: at most 256 ETH can start validating each epoch (6.4 minutes), about 57,600 ETH a day. Anything above that waits its turn." },
  { q: "Do I earn rewards while I'm in the queue?", a: "No. ETH waiting in the entry queue earns nothing until its validator is active. That's one reason people buy a liquid staking token on the market instead, which earns from the moment you hold it." },
  { q: "Does buying stETH or rETH mean waiting in the queue?", a: "Not for you. Buying a liquid staking token on an exchange or swap is immediate. The provider behind it still has to put new deposits through the queue, which can slightly lower its rate when the queue is long." },
  { q: "Is there also a queue to unstake?", a: "Yes, a separate exit queue with its own limit. This page tracks the entry queue only; withdrawal times for staking tokens depend on each provider." },
];

export const RATES_FAQ: QA[] = [
  { q: "What interest can I earn lending stablecoins on Ethereum?", a: "This page shows the live rates. In mid-December 2026 the large, long-running lending apps paid roughly 2% to 4% a year on USDC, USDT, DAI and USDS, and about 1.4% on ETH. Rates change every block and are never promised." },
  { q: "Why is the borrow rate always higher than the lending rate?", a: "Lenders are paid from borrowers' interest. Not every deposited dollar is lent out, and the app keeps a small cut (the reserve factor), so lenders earn less than borrowers pay. The more of a pool is borrowed, the closer the two rates get." },
  { q: "What is utilization, and why does it matter?", a: "Utilization is the share of a pool's deposits currently lent out. When it gets high, rates jump sharply to attract deposits and push borrowers to repay. Very high utilization also means lenders may have to wait to withdraw until borrowers repay or new deposits arrive." },
  { q: "What happens if I borrow against ETH and the price falls?", a: "Each app has a limit on how much you can owe compared with what your collateral is worth. If ETH falls far enough to cross that line, part of your ETH is sold automatically to repay the loan, with a penalty, often 5% or more of the amount sold. This is a liquidation, and it can happen in minutes." },
  { q: "Are DeFi lending rates safe?", a: "No lending rate is risk-free. Your deposit relies on the app's code, its price feeds, the people who can change its settings, and the stablecoin itself holding its value. There is no deposit insurance. Large, long-running apps have a better record, which is a signal, not a guarantee." },
];
