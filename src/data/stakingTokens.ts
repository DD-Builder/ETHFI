/**
 * Plain-English explanations of each staking token shown on /yields.
 * Keep claims durable (how the token works), not numbers that change (rates, sizes).
 * Reviewed: 2026-12-10. Re-check against each provider's own docs when updating.
 */
export type PayStyle = "rebasing" | "value";

export interface StakingToken {
  id: string; // matches POOLS ids in src/lib/yields.ts
  symbol: string;
  name: string; // issuer
  kind: "liquid-staking" | "restaking";
  /** How you receive rewards. */
  pays: PayStyle;
  /** One sentence: what it is. */
  what: string;
  /** How the staking is actually done, in plain words. */
  how: string;
  /** What makes it different from the others. */
  different: string;
  /** Interest disclosure shown next to the token, if any. */
  interest?: string;
  /** Sibling token people confuse it with. */
  sibling?: string;
}

export const PAY_STYLE: Record<PayStyle, string> = {
  rebasing: "Your token balance grows a little every day. 1 token stays worth about 1 ETH.",
  value: "Your balance stays the same, but each token becomes worth more ETH over time.",
};

export const STAKING_TOKENS: StakingToken[] = [
  {
    id: "lido", symbol: "stETH", name: "Lido", kind: "liquid-staking", pays: "rebasing",
    what: "The biggest liquid staking token: a receipt for ETH staked through Lido.",
    how: "Lido spreads deposits across many professional and community node operators chosen by its governance.",
    different: "The largest and most widely accepted in apps, so it's usually the easiest to sell or use. Its balance changes daily, which some apps and tax tools handle awkwardly.",
    sibling: "wstETH is the same thing wrapped so the balance stays fixed and the value grows instead. Many apps use wstETH.",
  },
  {
    id: "rocketpool", symbol: "rETH", name: "Rocket Pool", kind: "liquid-staking", pays: "value",
    what: "A receipt for ETH staked through Rocket Pool's network of independent node operators.",
    how: "Anyone can run a Rocket Pool node by putting up their own ETH as a bond, which is lost first if they misbehave. Your ETH is paired with theirs.",
    different: "The most decentralized of the big options: no single company runs the validators. The trade-off is a smaller market than stETH.",
  },
  {
    id: "coinbase", symbol: "cbETH", name: "Coinbase", kind: "liquid-staking", pays: "value",
    what: "A receipt for ETH staked by Coinbase, the US exchange.",
    how: "Coinbase runs the validators itself. You rely on one regulated company.",
    different: "Simple if you already use Coinbase. But it's centralized: one company holds the keys, and it can freeze the token in some cases.",
    interest: "People connected to this site own Coinbase shares.",
  },
  {
    id: "frax", symbol: "sfrxETH", name: "Frax", kind: "liquid-staking", pays: "value",
    what: "Frax's staking token. frxETH is the plain version; staking it gives sfrxETH, which earns the rewards.",
    how: "Frax runs its own validators. Rewards collect in a vault and raise sfrxETH's value.",
    different: "A two-token design: only sfrxETH earns. Holding frxETH alone earns nothing unless you put it to work elsewhere.",
    sibling: "frxETH is the non-earning half of the pair.",
  },
  {
    id: "stader", symbol: "ETHx", name: "Stader", kind: "liquid-staking", pays: "value",
    what: "A receipt for ETH staked through Stader.",
    how: "A mix of approved operators and open-entry operators who post a bond, similar in spirit to Rocket Pool.",
    different: "Smaller and newer than the leaders, with a thinner market for selling large amounts.",
  },
  {
    id: "swell", symbol: "swETH", name: "Swell", kind: "liquid-staking", pays: "value",
    what: "A receipt for ETH staked through Swell.",
    how: "Swell delegates to a set of node operators and passes on rewards through the token's value.",
    different: "A smaller provider. Swell also offers a separate restaking token, so check which one you hold.",
  },
  {
    id: "etherfi", symbol: "weETH", name: "ether.fi", kind: "restaking", pays: "value",
    what: "A liquid restaking token: ETH that is staked and then restaked to secure other services too.",
    how: "ether.fi stakes your ETH and also restakes it through restaking protocols, earning extra rewards on top of staking.",
    different: "Earns staking plus restaking rewards, and carries the extra restaking risks. Widely used in DeFi apps. (ethfi.xyz is not affiliated with ether.fi.)",
    sibling: "eETH is the same position with a growing balance; weETH is it wrapped so the value grows instead.",
  },
  {
    id: "renzo", symbol: "ezETH", name: "Renzo", kind: "restaking", pays: "value",
    what: "A liquid restaking token from Renzo.",
    how: "Renzo stakes and restakes deposits across restaking protocols and passes on the combined rewards.",
    different: "Higher potential reward, higher risk. ezETH has traded well below ETH before during market stress, which shows the depeg risk is real.",
  },
  {
    id: "kelp", symbol: "rsETH", name: "Kelp", kind: "restaking", pays: "value",
    what: "A liquid restaking token from Kelp.",
    how: "Kelp accepts ETH and staking tokens, restakes them, and gives you rsETH in return.",
    different: "Restaking risk plus the risks of whichever staking tokens sit underneath. Withdrawals can take days.",
  },
];

/** Plain questions and answers, reused for the page and its FAQ structured data. */
export const STAKING_FAQ: { q: string; a: string }[] = [
  {
    q: "What is a liquid staking token?",
    a: "A token you receive when you stake ETH through a provider. It represents your staked ETH plus rewards, and unlike staking directly, you can sell or use it while your ETH stays staked.",
  },
  {
    q: "What is restaking?",
    a: "Restaking means using ETH that is already staked to also secure other services, such as data networks or bridges, in exchange for extra rewards. The catch: those services can also penalize (slash) your stake if something goes wrong, so you take on more risk for the extra reward.",
  },
  {
    q: "How is weETH different from rETH?",
    a: "rETH is plain liquid staking: your ETH helps run Ethereum and earns the normal staking reward. weETH is liquid restaking: the same ETH is also used to secure other services for extra rewards, with extra ways to lose money. Both grow in value against ETH rather than changing your balance.",
  },
  {
    q: "Why does my stETH balance change every day?",
    a: "stETH is a rebasing token: rewards are paid by adding a little to your balance each day. Tokens like rETH and wstETH pay the other way: your balance stays fixed and each token becomes worth more ETH.",
  },
  {
    q: "Can I lose ETH by staking?",
    a: "Yes. A bug in a provider's code, penalties for misbehaving validators (slashing), or the token trading below ETH when you need to sell can all cost you. Restaking adds more of these risks. Staking rewards are variable and never promised.",
  },
  {
    q: "What are restaking points?",
    a: "Points are promises of possible future rewards, often tokens of uncertain value. They can be changed, diluted or never paid, so don't count them as income.",
  },
  {
    q: "Is ethfi.xyz the same as ether.fi?",
    a: "No. ethfi.xyz is an independent guide and is not affiliated with ether.fi, which issues weETH.",
  },
];
