/**
 * A rough reader type for a visit, inferred only from which pages were read and
 * what was clicked. It describes the visit, not the person.
 */
export type Persona = "Buyer" | "Protector" | "Tax filer" | "Staker" | "Fee watcher" | "DeFi explorer" | "Learner" | "Skimmer";

const RULES: [Persona, RegExp][] = [
  ["Tax filer", /crypto-taxes|^tax:/],
  ["Buyer", /choosing-an-exchange|^aff:(coinbase|kraken)/],
  ["Protector", /\/wallets|hardware-wallet|recovery-phrase|avoid-scams|token-approvals|^aff:(ledger|trezor)/],
  ["Staker", /yields|staking/],
  ["DeFi explorer", /defi|layer-2|^\/rates/],
  ["Fee watcher", /^\/gas|\/convert|\/weather|\/atis|\/embed/],
  ["Learner", /start-here|\/guides|glossary|eth-etfs|first-transaction|gas-fees/],
];

/** paths: pages viewed in order. affs: affiliate ids clicked. activeMs: total engaged time. */
export function persona(paths: string[], affs: string[] = [], activeMs = 0): Persona {
  if (paths.length <= 1 && activeMs < 10_000 && affs.length === 0) return "Skimmer";
  const tags = [...affs.map((a) => `aff:${a}`), ...affs.filter((a) => /koinly|cointracker|zenledger|coinledger/.test(a)).map(() => "tax:"), ...paths];
  const score = new Map<Persona, number>();
  for (const t of tags) for (const [p, re] of RULES) if (re.test(t)) { score.set(p, (score.get(p) ?? 0) + (t.startsWith("aff:") || t === "tax:" ? 3 : 1)); break; }
  let best: Persona = "Learner", n = 0;
  for (const [p, s] of score) if (s > n) { best = p; n = s; }
  return best;
}
