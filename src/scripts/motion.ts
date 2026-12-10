/**
 * Small, meaningful motion: sections ease in as they scroll into view, and numbers
 * count to their new value when live data changes. Off when the reader prefers reduced motion,
 * and nothing is hidden unless this script runs (so the page reads fine without JS).
 */
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- reveal on scroll ----------
const REVEAL = "main section > *, main .card, main .step, main .tok, main .page-head > *, main .prose > h2, main .prose > h3";

function setupReveal() {
  if (reduced() || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  const seen = new Set<Element>();
  for (const el of document.querySelectorAll<HTMLElement>(REVEAL)) {
    if (el.closest(".rv")) continue; // reveal the outermost match only
    if (el.getBoundingClientRect().top < innerHeight) continue; // already on screen: leave it be
    seen.add(el);
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => seen.has(c)) : [];
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
    el.classList.add("rv");
    io.observe(el);
  }
}

// ---------- count to new values ----------
const NUM = /^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/;

/** Animate an element's text from one formatted number to another, keeping prefix, suffix, commas and decimals. */
export function countTo(el: HTMLElement, next: string, ms = 700) {
  const prev = el.textContent || "";
  const a = NUM.exec(prev), b = NUM.exec(next);
  if (reduced() || !a || !b || a[1] !== b[1] || a[3] !== b[3]) { el.textContent = next; return; }
  const from = Number(a[2].replace(/,/g, "")), to = Number(b[2].replace(/,/g, ""));
  if (!isFinite(from) || !isFinite(to) || from === to) { el.textContent = next; return; }
  const dec = (b[2].split(".")[1] || "").length, comma = b[2].includes(",");
  const fmt = (n: number) => comma ? n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : n.toFixed(dec);
  const t0 = performance.now();
  const tok = Symbol();
  (el as any)._count = tok;
  const step = (t: number) => {
    if ((el as any)._count !== tok) return;
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = k < 1 ? b[1] + fmt(from + (to - from) * e) + b[3] : next;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- ATIS strip: a slow ticker when it doesn't fit (phones) ----------
function setupTicker() {
  const atis = document.getElementById("atis");
  if (!atis || reduced() || atis.scrollWidth <= atis.clientWidth + 4) return;
  const track = document.createElement("div");
  track.className = "atis-track";
  while (atis.firstChild) track.appendChild(atis.firstChild);
  track.querySelectorAll(".what").forEach((a) => a.remove());
  const copy = track.cloneNode(true) as HTMLElement;
  copy.setAttribute("aria-hidden", "true");
  copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  const run = document.createElement("div");
  run.className = "atis-run";
  run.appendChild(track);
  run.appendChild(copy);
  atis.appendChild(run);
  atis.style.setProperty("--tick", `${Math.round(track.scrollWidth / 28)}s`); // ~28px a second
  atis.classList.add("ticker");
}

/** Re-run a one-shot CSS animation class on an element. */
export function replay(el: Element, cls: string) {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

function start() { setupReveal(); setupTicker(); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
