import { onUpdate, chainOk, priceOk } from "./store";
import type { Chain } from "../lib/chain";
import { fmtGwei, fmtInt, fmtUsd } from "../lib/format";
import { costUsd } from "../lib/gas";

/**
 * The hero globe: a Fibonacci sphere of points that turns slowly. Each new block sends a
 * ripple across it (bigger when the block is fuller) and a few coral arcs for activity.
 * A heading ring (like an aircraft's HSI) turns with it. Tap a ripple for block details.
 */
declare global {
  interface Window { __heroAnimating?: boolean; __showTip?: () => void; }
}

const canvas = document.getElementById("orb") as HTMLCanvasElement | null;
if (canvas) init(canvas);

interface P3 { x: number; y: number; z: number; s: number; }
interface Wave { c: P3; t: number; a: number; e: Chain; px: number | null; sx?: number; sy?: number; front?: boolean; }
interface Arc { a: P3; b: P3; t: number; }

function init(C: HTMLCanvasElement) {
  const x = C.getContext("2d");
  if (!x) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 820px)").matches;
  const N = small ? 700 : 1400;
  const d = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => {
    W = C.clientWidth; H = C.clientHeight;
    C.width = W * d; C.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    if (reduce) draw(performance.now());
  };

  // Deterministic pseudo-random so the composition is stable.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const P: P3[] = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = ga * i;
    P.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r, s: rnd() });
  }
  let waves: Wave[] = [], arcs: Arc[] = [];
  let rot = 0.6, center = { x: 0, y: 0 }, Rad = 0, visible = true, running = false;

  const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const rotp = (p: P3) => {
    const cr = Math.cos(rot), sr = Math.sin(rot), tilt = -0.35;
    const X = p.x * cr - p.z * sr, Z = p.x * sr + p.z * cr;
    return { X, Y: p.y * Math.cos(tilt) - Z * Math.sin(tilt), Z: p.y * Math.sin(tilt) + Z * Math.cos(tilt) };
  };
  const proj = (p: P3, now: number) => {
    const r = rotp(p);
    let disp = 1 + Math.sin(now / 2200 + p.s * 6) * 0.006;
    for (const w of waves) {
      const age = (now - w.t) / 1000;
      const dd = Math.acos(Math.max(-1, Math.min(1, p.x * w.c.x + p.y * w.c.y + p.z * w.c.z)));
      disp += Math.exp(-Math.pow((dd - age * 0.9) * 7, 2)) * 0.07 * w.a * Math.max(0, 1 - age / 4);
    }
    return { X: center.x + r.X * Rad * disp, Y: center.y + r.Y * Rad * disp, z: r.Z, disp };
  };

  function draw(now: number) {
    x!.clearRect(0, 0, W, H);
    center = { x: W / 2, y: H * 0.47 };
    Rad = Math.min(W * 0.36, H * 0.33);
    if (!reduce) rot += 0.0016;
    const dot = css("--dot") || "22,25,26", mint = "18,181,147";

    // Heading ring, HSI-style. Labels near the lubber line are skipped so they don't collide.
    const BR = Rad * 1.13, hdg = (((rot * 180) / Math.PI) % 360 + 360) % 360;
    x!.save();
    x!.translate(center.x, center.y);
    x!.strokeStyle = `rgba(${dot},.22)`; x!.lineWidth = 1;
    x!.beginPath(); x!.arc(0, 0, BR, 0, 7); x!.stroke();
    x!.font = '500 10px "JetBrains Mono Variable", monospace'; x!.textAlign = "center"; x!.textBaseline = "middle";
    for (let a = 0; a < 360; a += 5) {
      const ang = ((a - hdg - 90) * Math.PI) / 180, L = a % 30 === 0 ? 9 : a % 10 === 0 ? 6 : 3;
      x!.strokeStyle = `rgba(${dot},${a % 30 === 0 ? 0.45 : 0.22})`;
      x!.beginPath(); x!.moveTo(Math.cos(ang) * BR, Math.sin(ang) * BR); x!.lineTo(Math.cos(ang) * (BR + L), Math.sin(ang) * (BR + L)); x!.stroke();
      if (a % 30 === 0 && Math.abs(((a - hdg + 540) % 360) - 180) > 12) {
        const lab = ({ 0: "N", 90: "E", 180: "S", 270: "W" } as Record<number, string>)[a] || String(a / 10);
        x!.fillStyle = `rgba(${dot},${/[NESW]/.test(lab) ? 0.6 : 0.38})`;
        x!.fillText(lab, Math.cos(ang) * (BR + 20), Math.sin(ang) * (BR + 20));
      }
    }
    x!.fillStyle = "rgba(18,181,147,.9)";
    x!.beginPath(); x!.moveTo(0, -BR + 2); x!.lineTo(-5, -BR - 8); x!.lineTo(5, -BR - 8); x!.closePath(); x!.fill();
    x!.fillStyle = `rgba(${dot},.55)`;
    x!.fillText("HDG " + String(Math.round(hdg) % 360).padStart(3, "0"), 0, -BR - 48);
    x!.restore();

    for (const p of P) {
      const q = proj(p, now), depth = (q.z + 1) / 2, lift = Math.max(0, q.disp - 1.006) * 14;
      x!.fillStyle = lift > 0.05 ? `rgba(${mint},${0.35 + depth * 0.6})` : `rgba(${dot},${0.08 + depth * 0.5})`;
      const s = 0.8 + depth * 1.5 + lift * 1.2;
      x!.fillRect(q.X - s / 2, q.Y - s / 2, s, s);
    }
    for (const a of arcs) {
      const age = (now - a.t) / 1000;
      if (age < 0 || age > 3) continue;
      const A = proj(a.a, now), B = proj(a.b, now);
      const mx = (A.X + B.X) / 2 - (center.x - (A.X + B.X) / 2) * 0.35, my = (A.Y + B.Y) / 2 - (center.y - (A.Y + B.Y) / 2) * 0.35;
      const k = Math.min(1, age / 1.2), f = Math.max(0, 1 - (age - 1.2) / 1.8);
      x!.strokeStyle = `rgba(240,122,85,${0.55 * f})`; x!.lineWidth = 1;
      x!.beginPath(); x!.moveTo(A.X, A.Y);
      for (let t = 0; t <= k; t += 0.04) { const u = 1 - t; x!.lineTo(u * u * A.X + 2 * u * t * mx + t * t * B.X, u * u * A.Y + 2 * u * t * my + t * t * B.Y); }
      x!.stroke();
    }
    for (const w of waves) {
      const q = proj(w.c, now);
      w.sx = q.X; w.sy = q.Y; w.front = q.z > -0.1;
      if (!w.front) continue;
      const age = (now - w.t) / 1000;
      x!.strokeStyle = `rgba(${mint},${Math.max(0.15, 0.8 - age / 6)})`; x!.lineWidth = 1.2;
      x!.beginPath(); x!.arc(q.X, q.Y, 6 + Math.min(age, 8) * 3, 0, 7); x!.stroke();
      x!.fillStyle = `rgba(${mint},.9)`;
      x!.beginPath(); x!.arc(q.X, q.Y, 2.5, 0, 7); x!.fill();
    }
    if (!reduce) {
      waves = waves.filter((w) => now - w.t < 20000);
      arcs = arcs.filter((a) => now - a.t < 3200);
    }
  }

  function loop(now: number) {
    if (!visible || document.hidden) { running = false; window.__heroAnimating = false; return; }
    draw(now);
    requestAnimationFrame(loop);
  }
  function start() {
    if (reduce || running) return;
    running = true; window.__heroAnimating = true;
    requestAnimationFrame(loop);
  }

  window.__heroAnimating = false;
  size();
  addEventListener("resize", size);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }).observe(C);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
  start();

  function addBlock(e: Chain, px: number | null, t: number) {
    waves.push({ c: P[Math.floor(rnd() * N)], t, a: 0.6 + e.gasUsedRatio, e, px });
    const n = reduce ? 0 : Math.min(14, 3 + Math.round(e.txCount / 40));
    for (let k = 0; k < n; k++) arcs.push({ a: P[Math.floor(rnd() * N)], b: P[Math.floor(rnd() * N)], t: t + k * 120 });
    if (reduce) draw(performance.now());
  }

  let seeded = false;
  onUpdate((s) => {
    const c = chainOk(s);
    if (!c) return;
    const px = priceOk(s)?.usd ?? null;
    if (!seeded) {
      seeded = true;
      // A few recent-looking ripples so the globe is never empty on arrival.
      for (let i = 4; i >= 1; i--) addBlock({ ...c, blockNumber: c.blockNumber - i }, px, performance.now() - i * 3500);
    }
    if (s.newBlock) addBlock(c, px, performance.now());
  });

  const tip = document.getElementById("tip");
  C.addEventListener("click", (ev) => {
    if (!tip) return;
    const r = C.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top;
    let best: Wave | null = null, bd = 40;
    for (const w of waves) {
      if (!w.front || w.sx === undefined || w.sy === undefined) continue;
      const dd = Math.hypot(w.sx - mx, w.sy - my);
      if (dd < bd) { bd = dd; best = w; }
    }
    if (!best) { tip.style.opacity = "0"; return; }
    const e = best.e;
    const cost = best.px ? `<br>sending ETH cost ${fmtUsd(costUsd(21000, e.baseFeeGwei, best.px))}` : "";
    tip.innerHTML = `Block <b>${fmtInt(e.blockNumber)}</b><br>${Math.round(e.gasUsedRatio * 100)}% full · ${fmtGwei(e.baseFeeGwei)} gwei${cost}`;
    tip.style.left = Math.min(best.sx! + 14, W - 200) + "px";
    tip.style.top = best.sy! - 10 + "px";
    tip.style.opacity = "1";
    clearTimeout((tip as any)._t);
    (tip as any)._t = setTimeout(() => (tip.style.opacity = "0"), 4000);
  });
  window.__showTip = () => {
    const w = waves.filter((w) => w.front).at(-1);
    if (!w) return;
    const r = C.getBoundingClientRect();
    C.dispatchEvent(new MouseEvent("click", { clientX: r.left + w.sx!, clientY: r.top + w.sy! }));
  };
}
