export const ACTIONS = [
  { id: "send", label: "Send ETH", gas: 21_000 },
  { id: "erc20", label: "Send a token (USDC etc.)", gas: 65_000 },
  { id: "swap", label: "Swap on an exchange app", gas: 150_000 },
  { id: "mint", label: "Mint an NFT", gas: 120_000 },
] as const;

/** Dollar cost of a transaction: gas units × price per unit (gwei → ETH) × ETH price. */
export const costUsd = (gasUnits: number, gwei: number, ethUsd: number) => gasUnits * gwei * 1e-9 * ethUsd;

/** Base-fee thresholds in gwei. `fair` is also where the gauge reads full. */
export const THRESHOLDS = { cavu: 1, fair: 5 } as const;

export type Level = "cavu" | "fair" | "marginal";

export interface Verdict {
  level: Level;
  word: string; // pilot word for the Conditions card
  plain: string; // plain-English headline for the hero
  line: string; // one-sentence explanation
  atis: string; // ATIS "conditions" phrase
  gloss: string; // explanation under the pilot word
  short: string; // a few words for small readouts
}

export function verdict(baseFeeGwei: number, gasUsedRatio: number): Verdict {
  const busy = gasUsedRatio > 0.9;
  const level: Level =
    baseFeeGwei < THRESHOLDS.cavu && !busy ? "cavu" : baseFeeGwei < THRESHOLDS.fair ? "fair" : "marginal";
  const full = `Blocks are about ${Math.round(gasUsedRatio * 100)}% full`;
  if (level === "cavu")
    return {
      level, word: "CAVU.", plain: "Calm — a good time to send", line: `${full} and fees are low.`,
      atis: "CAVU — GOOD TIME TO SEND", short: "low — cheap to send",
      gloss: "Ceiling and visibility unlimited — pilot shorthand for perfect conditions. A good time to send.",
    };
  if (level === "fair")
    return {
      level, word: "Fair.", plain: "Moderate — fine for most things", line: `${full} and fees are moderate.`,
      atis: "FAIR — FINE FOR MOST THINGS", short: "moderate",
      gloss: "Fine for most things; big or non-urgent transactions can wait for clearer skies.",
    };
  return {
    level, word: "Marginal.", plain: "Busy — consider waiting", line: `${full} and fees are high.`,
    atis: "MARGINAL — CONSIDER WAITING", short: "high — consider waiting",
    gloss: "Fees are high right now. Unless it's urgent, waiting an hour or two usually costs less.",
  };
}

/** Annual staking income. */
export const stakeIncome = (eth: number, apyPct: number, ethUsd: number) => {
  const ethYr = Math.max(0, eth) * (apyPct / 100);
  return { ethYr, usdYr: ethYr * ethUsd };
};
