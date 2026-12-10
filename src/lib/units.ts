/** Exact Ethereum unit conversion using BigInt wei. No floating point for ETH ⇄ gwei ⇄ wei. */

export type Unit = "eth" | "gwei" | "wei";
export const DECIMALS: Record<Unit, number> = { eth: 18, gwei: 9, wei: 0 };

/** Parse a user-typed decimal amount in `unit` to wei. Returns null for anything that isn't a plain non-negative number. */
export function toWei(input: string, unit: Unit): bigint | null {
  const s = input.trim().replace(/[,_\s]/g, "");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const [int = "", frac = ""] = s.split(".");
  const d = DECIMALS[unit];
  if (frac.length > d && /[1-9]/.test(frac.slice(d))) return null; // finer than 1 wei
  const padded = (frac + "0".repeat(d)).slice(0, d);
  return BigInt((int || "0") + padded);
}

/** Format wei as a decimal string in `unit`, trimming trailing zeros. */
export function fromWei(wei: bigint, unit: Unit): string {
  const d = DECIMALS[unit];
  if (d === 0) return wei.toString();
  const s = wei.toString().padStart(d + 1, "0");
  const int = s.slice(0, -d), frac = s.slice(-d).replace(/0+$/, "");
  return frac ? `${int}.${frac}` : int;
}

/** Add thousands separators to the integer part of a decimal string. */
export function group(dec: string): string {
  const [i, f] = dec.split(".");
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return f ? `${g}.${f}` : g;
}

/** USD value of a wei amount at `ethUsd` (floating point is fine for display dollars). */
export const weiToUsd = (wei: bigint, ethUsd: number) => (Number(wei) / 1e18) * ethUsd;

/** Wei for a USD amount at `ethUsd`, rounded down to whole wei. Null if price or amount is invalid. */
export function usdToWei(usd: string, ethUsd: number): bigint | null {
  const n = Number(usd.trim().replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0 || !(ethUsd > 0)) return null;
  // 18 significant digits of ETH is beyond float precision; round to 1e-12 ETH (1,000 gwei-millionths) then scale.
  const microEth = Math.floor((n / ethUsd) * 1e12);
  return BigInt(microEth) * 1_000_000n;
}

/** Fee for `gasUnits` at a total price of `gwei` per unit, in wei. */
export const feeWei = (gasUnits: number, gwei: string): bigint | null => {
  const g = toWei(gwei, "gwei");
  if (g === null || !Number.isInteger(gasUnits) || gasUnits < 0) return null;
  return g * BigInt(gasUnits);
};
