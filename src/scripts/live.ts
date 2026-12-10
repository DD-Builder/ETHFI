import { createPoller } from "./poll";
import { onUpdate, publish, chainOk, priceOk, state } from "./store";
import { fmtGwei, fmtInt, fmtUsd, natoLetter, timeAgo, zulu } from "../lib/format";
import { costUsd, verdict } from "../lib/gas";

import { countTo, replay } from "./motion";

const $$ = (key: string) => document.querySelectorAll<HTMLElement>(`[data-live="${key}"]`);
/** Numbers that count to their new value instead of jumping. */
const COUNT = new Set(["block", "basefee", "ethusd", "sendusd"]);
const setAll = (key: string, text: string) => $$(key).forEach((el) => {
  if (el.textContent === text) return;
  if (key === "atis-letter" && el.textContent && el.textContent !== "\u2014") replay(el, "roll");
  if (COUNT.has(key) && el.textContent && el.textContent !== "—") countTo(el, text);
  else el.textContent = text;
});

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

// Slot timer: a bar that fills over the ~12 seconds between blocks, from the real block time.
const SLOT = 12_000;
function slotTick() {
  const fills = document.querySelectorAll<HTMLElement>("[data-slot]");
  if (!fills.length) return;
  const c = state.chain?.status === "ok" ? state.chain.data : null;
  if (!c) { fills.forEach((f) => { f.style.transform = "scaleX(0)"; }); return; }
  const since = Date.now() - c.timestamp * 1000;
  const k = Math.max(0, Math.min(1, since / SLOT));
  fills.forEach((f) => { f.style.transform = `scaleX(${k.toFixed(3)})`; f.classList.toggle("due", since > SLOT); });
  const left = Math.ceil((SLOT - since) / 1000);
  setAll("next-block", since < 0 ? "new every ~12 s" : left > 0 ? `next block in ~${left} s` : "next block any moment");
}
setInterval(slotTick, 250);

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
