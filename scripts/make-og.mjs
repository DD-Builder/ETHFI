// Renders 1200×630 share images into public/og/ for each guide and main page.
// Run after adding or renaming a guide:  node scripts/make-og.mjs   (needs Playwright + Chromium)
import { chromium } from "playwright";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const F = join(root, "node_modules/@fontsource-variable");
const font = (rel) => `data:font/woff2;base64,${readFileSync(join(F, rel)).toString("base64")}`;
const ARCHIVO = font("archivo/files/archivo-latin-wdth-normal.woff2");
const MONO = font("jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2");
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const pages = [
  { slug: "gas", eyebrow: "LIVE · CONDITIONS", title: "Is now a good time <b>to send?</b>" },
  { slug: "weather", eyebrow: "WEEKLY · NETWORK WEATHER", title: "The week on Ethereum, <b>in one look.</b>" },
  { slug: "yields", eyebrow: "STAKING · RANGE", title: "Staking yields, <b>with the risks.</b>" },
  { slug: "rates", eyebrow: "LIVE · DEFI LENDING", title: "Lend and borrow rates, <b>with the catch.</b>" },
  { slug: "wallets", eyebrow: "HARDWARE WALLETS", title: "Ledger vs Trezor, <b>honestly compared.</b>" },
  { slug: "convert", eyebrow: "TOOLS · CONVERTER", title: "ETH, gwei, wei, <b>dollars.</b>" },
  { slug: "staking-queue", eyebrow: "LIVE · BEACON CHAIN", title: "The staking queue, <b>right now.</b>" },
  { slug: "staking-tokens", eyebrow: "EXPLAINER · STAKING", title: "stETH, rETH, weETH: <b>what they are.</b>" },
  { slug: "glossary", eyebrow: "GLOSSARY", title: "Ethereum's words, <b>plainly.</b>" },
];
for (const f of readdirSync(join(root, "src/content/guides"))) {
  const src = readFileSync(join(root, "src/content/guides", f), "utf8");
  const title = (src.match(/^title:\s*"?(.*?)"?\s*$/m) || [])[1];
  const order = (src.match(/^order:\s*(\d+)/m) || [])[1];
  if (title) pages.push({ slug: f.replace(/\.md$/, ""), eyebrow: `GUIDE ${String(order).padStart(2, "0")}`, title: esc(title) });
}

const html = (p) => `<!doctype html><html><head><style>
@font-face{font-family:A;src:url(${ARCHIVO});font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:M;src:url(${MONO});font-weight:100 800}
body{margin:0;width:1200px;height:630px;background:#F3F4F1;color:#16191A;overflow:hidden;position:relative}
.g{position:absolute;inset:-20%;background:radial-gradient(40% 40% at 85% 30%,rgba(143,235,214,.6),transparent 70%),radial-gradient(35% 35% at 10% 90%,rgba(255,196,170,.45),transparent 70%);filter:blur(20px)}
.l{position:absolute;left:80px;top:64px;font:300 30px A;font-stretch:125%;letter-spacing:.06em;display:flex;align-items:center;gap:12px}.l b{font-weight:600}
.e{position:absolute;left:80px;top:200px;font:500 17px M;letter-spacing:.2em;color:#0B7A63}
h1{position:absolute;left:80px;right:300px;top:240px;margin:0;font:200 72px/1.04 A;font-stretch:115%;letter-spacing:-.03em}h1 b{font-weight:500}
.s{position:absolute;left:80px;bottom:60px;font:500 15px M;letter-spacing:.16em;color:#6F7774}
svg.r{position:absolute;right:-120px;top:120px;opacity:.9}
</style></head><body><div class="g"></div>
<div class="l"><svg width="30" height="30" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="#12B593" stroke-width="1.6"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#16191A" stroke-width="1.6" opacity=".55"/></svg><span><b>eth</b>fi</span></div>
<div class="e">${p.eyebrow}</div><h1>${p.title}</h1>
<div class="s">ETHFI.XYZ · ETHEREUM, PLAINLY EXPLAINED · INDEPENDENT</div>
<svg class="r" width="420" height="420" viewBox="-210 -210 420 420">${ring()}</svg></body></html>`;

function ring() {
  let h = '<circle r="190" fill="none" stroke="rgba(22,25,26,.18)"/>';
  for (let a = 0; a < 360; a += 5) {
    const r = (a * Math.PI) / 180, L = a % 30 ? 4 : 10;
    h += `<line x1="${Math.cos(r) * 190}" y1="${Math.sin(r) * 190}" x2="${Math.cos(r) * (190 + L)}" y2="${Math.sin(r) * (190 + L)}" stroke="rgba(22,25,26,.3)"/>`;
  }
  const N = 700, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, rr = Math.sqrt(1 - y * y), t = ga * i;
    const x = Math.cos(t) * rr, z = Math.sin(t) * rr, d = (z + 1) / 2, s = 0.8 + d * 2;
    h += `<rect x="${x * 165 - s / 2}" y="${y * 165 - s / 2}" width="${s}" height="${s}" fill="rgba(22,25,26,${0.08 + d * 0.45})"/>`;
  }
  return h + '<path d="M0,-188 l-7,-12 h14z" fill="#12B593"/>';
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of pages) {
  await page.setContent(html(p), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, "public/og", `${p.slug}.png`) });
  console.log("og/" + p.slug + ".png");
}
await browser.close();
