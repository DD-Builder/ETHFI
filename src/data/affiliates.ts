/**
 * Every company we may earn from. One place to edit.
 *
 * Until the owner joins a program, `affiliateUrl` stays empty and links go to the
 * company's plain official site (no tracking). After joining, paste the tracking
 * link the program gives you into `affiliateUrl`.
 */
export type Category = "wallet" | "tax" | "exchange";

export interface Affiliate {
  name: string;
  category: Category;
  officialUrl: string;
  affiliateUrl?: string;
  /** What they are, in one line, for /how-we-earn. */
  blurb: string;
  /** Roughly how we are paid, for /how-we-earn. Keep honest and general. */
  terms: string;
  /** Our own financial interest in the company, disclosed wherever we link to it. */
  interest?: string;
}

export const AFFILIATES = {
  ledger: {
    name: "Ledger",
    category: "wallet",
    officialUrl: "https://www.ledger.com",
    affiliateUrl: "",
    blurb: "Hardware wallets made in France; the most widely sold.",
    terms: "A percentage of the sale if you buy after clicking.",
  },
  trezor: {
    name: "Trezor",
    category: "wallet",
    officialUrl: "https://trezor.io",
    affiliateUrl: "",
    blurb: "Hardware wallets from Czech company SatoshiLabs; open-source firmware.",
    terms: "A percentage of the sale if you buy after clicking.",
  },
  koinly: {
    name: "Koinly",
    category: "tax",
    officialUrl: "https://koinly.io",
    affiliateUrl: "",
    blurb: "Crypto tax software that builds reports from your exchange and wallet history.",
    terms: "A percentage of a paid plan if you buy after clicking.",
  },
  cointracker: {
    name: "CoinTracker",
    category: "tax",
    officialUrl: "https://www.cointracker.io",
    affiliateUrl: "",
    blurb: "Crypto portfolio and tax software, popular in the US.",
    terms: "A percentage of a paid plan if you buy after clicking.",
  },
  zenledger: {
    name: "ZenLedger",
    category: "tax",
    officialUrl: "https://zenledger.io",
    affiliateUrl: "",
    blurb: "US crypto tax software that imports exchange, wallet and DeFi activity and prepares IRS forms.",
    terms: "A percentage of a paid plan if you buy after clicking.",
    interest: "People connected to this site have invested in ZenLedger.",
  },
  coinbase: {
    name: "Coinbase",
    category: "exchange",
    officialUrl: "https://www.coinbase.com",
    affiliateUrl: "",
    blurb: "US-listed public company and licensed exchange.",
    terms: "A referral fee if you sign up and trade after clicking. Not shown in the UK.",
    interest: "People connected to this site own Coinbase shares.",
  },
  kraken: {
    name: "Kraken",
    category: "exchange",
    officialUrl: "https://www.kraken.com",
    affiliateUrl: "",
    blurb: "Long-running licensed exchange, founded 2011.",
    terms: "A referral fee if you sign up and trade after clicking. Not shown in the UK.",
  },
} satisfies Record<string, Affiliate>;

export type AffiliateId = keyof typeof AFFILIATES;

export function linkFor(id: AffiliateId): string {
  const a: Affiliate = AFFILIATES[id];
  return a.affiliateUrl || a.officialUrl;
}

export const isGeoGated = (id: AffiliateId) => AFFILIATES[id].category === "exchange";
