import { createPoller } from "./poll";
import { onUpdate, publish, chainOk, priceOk, state } from "./store";
import { fmtGwei, fmtInt, fmtUsd, natoLetter, timeAgo, zulu } from "../lib/format";
import { costUsd, verdict } from "../lib/gas";

const $$ = (key: string) => document.querySelectorAll<HTMLElement>(`[data-live="${key}"]`);
const setAll = (key: string, text: string) => $$(key).forEach((el) => { if (el.textContent !== text) el.textContent = text; });

async function getJson(url: string): Promise<any> {
  try {
    const r = await fetch(url, { headers: { accept: "application/json" } });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } catch {
    return { status: "unavailable", source: url };
  }
}

// Clock
const clock = () => { const z = document.getElementById("zulu"); if (z) z.textContent = zulu(new Date()); };
clock();
setInterval(clock, 10_000);

// Common readouts (ATIS strip + any data-live element)
onUpdate((s) => {
  const c = chainOk(s), p = priceOk(s);
  const dot = document.getElementById("live-dot"), st = document.getElementById("live-state");
  if (c) {
    const v = verdict(c.baseFeeGwei, c.gasUsedRatio);
    setAll("block", fmtInt(c.blockNumber));
    setAll("basefee", fmtGwei(c.baseFeeGwei));
    setAll("load", Math.round(c.gasUsedRatio * 100) + "%");
    setAll("atis-letter", natoLetter(c.blockNumber));
    setAll("atis-cond", v.atis);
    setAll("verdict-plain", v.plain);
    setAll("verdict-word", v.word);
    setAll("verdict-line", v.line);
    setAll("verdict-gloss", v.gloss);
    setAll("verdict-short", v.short);
    $$("verdict-level").forEach((el) => { el.className = el.className.replace(/\blv-\w+/g, "").trim() + " lv-" + v.level; });
    dot?.classList.remove("off");
    if (st) st.textContent = "Live · mainnet";
    if (s.newBlock) {
      const a = document.getElementById("atis");
      a?.classList.remove("tick"); void a?.offsetWidth; a?.classList.add("tick");
    }
  } else if (s.chain) {
    ["block", "basefee", "load", "atis-letter"].forEach((k) => setAll(k, "—"));
    setAll("atis-cond", "DATA UNAVAILABLE");
    dot?.classList.add("off");
    if (st) st.textContent = "Data unavailable";
  }
  if (p) {
    setAll("ethusd", fmtUsd(p.usd));
    if (s.price?.status === "ok") setAll("price-src", s.price.source);
    setAll("eth-change", (p.change24h > 0 ? "+" : "") + p.change24h.toFixed(2) + "% today");
  } else if (s.price) setAll("ethusd", "—");
  if (c && p) setAll("sendusd", fmtUsd(costUsd(21000, c.baseFeeGwei, p.usd)));
});

// "updated N ago" labels
setInterval(() => {
  const iso = state.chain?.status === "ok" ? state.chain.updatedAt : null;
  setAll("chain-ago", iso ? timeAgo(iso, Date.now()) : "—");
}, 1000);

// Initial data from the server (filled in by the edge middleware), then poll.
try {
  const seed = JSON.parse(document.getElementById("live-data")?.textContent || "null");
  if (seed && (seed.chain || seed.price)) publish({ chain: seed.chain ?? undefined, price: seed.price ?? undefined });
} catch { /* ignore */ }

createPoller(async () => publish({ chain: await getJson("/api/chain") }), 12_000);
createPoller(async () => publish({ price: await getJson("/api/price") }), 60_000);
