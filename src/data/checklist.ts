import type { AffiliateId } from "./affiliates";

export interface Step {
  challenge: string;
  response: string; // challenge/response, as in a cockpit checklist
  detail: string;
  guide: { href: string; label: string };
  partners: AffiliateId[];
}

export const STEPS: Step[] = [
  { challenge: "Understand what ETH is", response: "UNDERSTOOD", detail: "A shared computer nobody owns, explained in six minutes.",
    guide: { href: "/guides/start-here", label: "Read: Start here" }, partners: [] },
  { challenge: "Choose a licensed exchange", response: "LICENSED", detail: "Licences, fees and custody: what to check before you sign up.",
    guide: { href: "/guides/choosing-an-exchange", label: "Read the guide" }, partners: ["coinbase", "kraken"] },
  { challenge: "Get a hardware wallet", response: "SET UP", detail: "Keep long-term savings off exchanges, on a device only you control.",
    guide: { href: "/wallets", label: "Compare wallets" }, partners: ["ledger", "trezor"] },
  { challenge: "Store your recovery phrase offline", response: "OFFLINE", detail: "The single habit that matters most.",
    guide: { href: "/guides/recovery-phrase", label: "Read the guide" }, partners: [] },
  { challenge: "Learn the scam tells", response: "BRIEFED", detail: "Wallet drainers, fake support, address poisoning.",
    guide: { href: "/guides/avoid-scams", label: "Read the guide" }, partners: [] },
  { challenge: "Know your tax duties (US)", response: "NOTED", detail: "What counts as taxable, and the new Form 1099-DA.",
    guide: { href: "/guides/crypto-taxes-us", label: "Read the guide" }, partners: ["koinly", "cointracker", "zenledger"] },
];
