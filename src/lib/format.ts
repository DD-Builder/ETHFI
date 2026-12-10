export const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");

export function fmtUsd(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n > 0 && n < 0.01) return "<$0.01";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  const d = n >= 1000 ? 0 : 2;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Gwei: 3 decimals under 1, 2 under 10, else 1. */
export function fmtGwei(g: number): string {
  if (!Number.isFinite(g)) return "—";
  if (g < 1) return g.toFixed(3);
  if (g < 10) return g.toFixed(2);
  return g.toFixed(1);
}

export function fmtPct(p: number, signed = false): string {
  const s = p.toFixed(2) + "%";
  return signed && p > 0 ? "+" + s : s;
}

export function timeAgo(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (!Number.isFinite(s)) return "—";
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
}

/** "1432Z": UTC hours and minutes, as pilots write it. */
export const zulu = (d: Date) =>
  String(d.getUTCHours()).padStart(2, "0") + String(d.getUTCMinutes()).padStart(2, "0") + "Z";

export const NATO = [
  "ALFA", "BRAVO", "CHARLIE", "DELTA", "ECHO", "FOXTROT", "GOLF", "HOTEL", "INDIA", "JULIETT", "KILO", "LIMA", "MIKE",
  "NOVEMBER", "OSCAR", "PAPA", "QUEBEC", "ROMEO", "SIERRA", "TANGO", "UNIFORM", "VICTOR", "WHISKEY", "XRAY", "YANKEE", "ZULU",
];
/** ATIS letter: advances one letter per block, like a re-issued broadcast. */
export const natoLetter = (block: number) => NATO[((block % 26) + 26) % 26];
/** ATIS edition letter: a new edition every hour on the hour (UTC), like a routine airport ATIS. */
export const atisLetter = (unixSec: number) => natoLetter(Math.floor(unixSec / 3600));
