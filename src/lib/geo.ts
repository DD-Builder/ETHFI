/** Countries where exchange promotions are not shown (UK financial-promotion rules). */
export const RESTRICTED = ["GB"];

/** Fail closed: unknown country counts as restricted. */
export function isRestricted(country: string | null | undefined): boolean {
  if (!country || !/^[A-Z]{2}$/.test(country) || country === "XX" || country === "T1") return true;
  return RESTRICTED.includes(country);
}
