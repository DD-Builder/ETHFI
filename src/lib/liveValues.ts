import type { Chain } from "./chain";
import type { Price } from "./price";
import type { Result } from "./types";
import { fmtGwei, fmtInt, fmtUsd, natoLetter } from "./format";
import { costUsd, verdict } from "./gas";

/** Text for every `data-live` key, from server data. Missing data → key omitted (placeholder stays). */
export function liveValues(chain: Result<Chain> | null, price: Result<Price> | null): Record<string, string> {
  const out: Record<string, string> = {};
  const c = chain?.status === "ok" ? chain.data : null;
  const p = price?.status === "ok" ? price.data : null;
  if (c) {
    const v = verdict(c.baseFeeGwei, c.gasUsedRatio);
    Object.assign(out, {
      block: fmtInt(c.blockNumber),
      basefee: fmtGwei(c.baseFeeGwei),
      load: Math.round(c.gasUsedRatio * 100) + "%",
      "atis-letter": natoLetter(c.blockNumber),
      "atis-cond": v.atis,
      "verdict-plain": v.plain,
      "verdict-word": v.word,
      "verdict-line": v.line,
      "verdict-gloss": v.gloss,
      "verdict-short": v.short,
      "chain-ago": "just now",
    });
  } else if (chain) {
    out["atis-cond"] = "DATA UNAVAILABLE";
  }
  if (p) {
    out.ethusd = fmtUsd(p.usd);
    out["eth-change"] = (p.change24h > 0 ? "+" : "") + p.change24h.toFixed(2) + "% today";
    if (price?.status === "ok") out["price-src"] = price.source;
  }
  if (c && p) out.sendusd = fmtUsd(costUsd(21000, c.baseFeeGwei, p.usd));
  return out;
}

/** JSON safe to embed inside a <script type="application/json"> element. */
const LINE_SEPS = new RegExp("[" + String.fromCharCode(0x2028, 0x2029) + "]", "g");
export const embedJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c").replace(LINE_SEPS, "");
