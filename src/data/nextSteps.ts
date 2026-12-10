import type { AffiliateId } from "./affiliates";

/**
 * Short "where to go from here" cards. Each one answers the question a reader is
 * likely to have next, points to the guide that answers it, and lists the
 * disclosed partners for that step. One place to edit the wording.
 */
export interface NextStep {
  title: string;
  text: string;
  guide: { href: string; label: string };
  partners: AffiliateId[];
}

export const NEXT_STEPS = {
  buy: {
    title: "Ready to buy your first ETH?",
    text: "Use a licensed exchange, turn on app-based two-factor sign-in, and start small.",
    guide: { href: "/guides/choosing-an-exchange", label: "How to choose an exchange" },
    partners: ["coinbase", "kraken"],
  },
  protect: {
    title: "Holding more than you'd want to lose?",
    text: "Fees are the small cost. Keeping your keys off the internet matters far more. A hardware wallet does that.",
    guide: { href: "/wallets", label: "Compare hardware wallets" },
    partners: ["ledger", "trezor"],
  },
  tax: {
    title: "Earning staking rewards?",
    text: "In the US, rewards count as income when you receive them, and selling or swapping can be a taxable event. Tax software builds the forms from your history.",
    guide: { href: "/guides/crypto-taxes-us", label: "Crypto taxes in the US" },
    partners: ["koinly", "cointracker", "zenledger"],
  },
  taxSell: {
    title: "Sold or swapped ETH this year?",
    text: "Each sale or swap is a taxable event in the US. Tax software matches your trades and fills in Form 8949.",
    guide: { href: "/guides/crypto-taxes-us", label: "Crypto taxes in the US" },
    partners: ["koinly", "cointracker", "zenledger"],
  },
} satisfies Record<string, NextStep>;

export type NextStepId = keyof typeof NEXT_STEPS;
export const NEXT_STEP_IDS = Object.keys(NEXT_STEPS) as [NextStepId, ...NextStepId[]];
