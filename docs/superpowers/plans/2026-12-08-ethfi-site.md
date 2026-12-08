# ethfi.xyz Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, trustworthy Ethereum tools-and-guides site at ethfi.xyz with live chain data, run by Dinosaur Dog, LLC.

**Architecture:** Astro static site on Cloudflare Pages. A thin `/api/*` layer of Cloudflare Pages Functions fetches and normalizes upstream data (RPC, CoinGecko, DefiLlama) with edge caching; pure normalization logic lives in `src/lib/` so it is unit-tested without the network. Client islands are small vanilla TS modules (no UI framework).

**Tech Stack:** Astro 5, TypeScript, Vitest, Playwright (pre-installed Chromium), @fontsource (self-hosted fonts), Cloudflare Pages + Functions, Wrangler (local preview only).

**Spec:** `docs/superpowers/specs/2026-12-08-ethfi-site-design.md`

## Global Constraints

- Footer on every page: "Independent — not affiliated with ether.fi or any exchange." and "Operated by Dinosaur Dog, LLC".
- Wordmark "ethfi" lowercase, tagline "Ethereum, plainly explained." No ".fi" dot styling.
- Palette tokens: paper `#F5F1E8`, ink `#16140F`, sea `#0E5E58`, signal `#E5532D`; sand/stone neutrals derived. No black-and-purple anywhere.
- Fonts self-hosted: Fraunces (headlines), Inter (body), JetBrains Mono (numbers).
- No third-party scripts except Cloudflare Web Analytics; no cookies; no wallet connect; never ask for seed phrase/funds.
- Never the words "guaranteed" or "safe" describing yields/products.
- Every live number shows source + "updated N ago"; failure shows "Data unavailable".
- Exchange affiliate links hidden unless `/api/geo` returns a non-restricted country (fail closed). Restricted list: `["GB"]`.
- EEA credential phrased exactly: "an early member of the Enterprise Ethereum Alliance (2017)" linking to https://entethalliance.org/enterprise-ethereum-alliance-expands-dramatically-announcing-86-new-members/
- All motion disabled under `prefers-reduced-motion: reduce`.
- WCAG AA contrast; Lighthouse performance ≥ 90 on home.

## Review Focus

1. Upstream API down/slow/malformed → API returns `{status:"unavailable"}` with 200, UI shows "Data unavailable", no exceptions (Task 2 tests).
2. JS disabled or `/api/geo` fails → exchange links stay hidden; site content readable (Task 7 test).
3. Narrow phone (360px) → no horizontal scroll on any page, yields table scrolls inside its own container (Task 8 test).
4. Background tab → polling pauses on `visibilitychange` and resumes (Task 3 test).
5. Reduced motion → hero renders a static frame, no rAF loop (Task 3 test).

---

### Task 1: Scaffold, design system, layout, security headers

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/pages/index.astro` (placeholder), `public/_headers`, `public/favicon.svg`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `.gitignore`

**Interfaces:**
- Produces: `Base.astro` props `{ title: string; description: string; affiliate?: boolean }` — when `affiliate` is true renders the commission notice banner at top of main. CSS custom properties `--paper --ink --sea --signal --sand --stone --font-serif --font-sans --font-mono`.

- [ ] Step 1: Write `tests/e2e/smoke.spec.ts`: visiting `/` shows header wordmark "ethfi", footer text containing "not affiliated with ether.fi" and "Dinosaur Dog, LLC"; response headers include `content-security-policy` and `strict-transport-security` (served by `wrangler pages dev dist`).
- [ ] Step 2: Run `npx playwright test --trace off` → FAIL (no site).
- [ ] Step 3: Scaffold Astro (static output), tokens, layout, header nav (Yields, Gas, Guides, About), footer (trust lines, links to /how-we-earn, /disclaimer, /privacy, /domain). `_headers` sets CSP (`default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'`), HSTS, `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- [ ] Step 4: `npm run build && npx playwright test --trace off` → PASS.
- [ ] Step 5: Commit.

### Task 2: Data layer (lib + Pages Functions)

**Files:**
- Create: `src/lib/types.ts`, `src/lib/chain.ts`, `src/lib/price.ts`, `src/lib/yields.ts`, `src/lib/geo.ts`, `src/lib/fetchJson.ts`, `functions/api/chain.ts`, `functions/api/price.ts`, `functions/api/yields.ts`, `functions/api/geo.ts`, `tests/unit/*.test.ts`

**Interfaces:**
- `type Result<T> = { status: "ok"; data: T; source: string; updatedAt: string } | { status: "unavailable"; source: string }`
- `fetchJson(url, init?, timeoutMs = 5000): Promise<unknown>` — throws on timeout/non-2xx.
- `getChain(fetchFn): Promise<Result<{ blockNumber: number; baseFeeGwei: number; gasUsedRatio: number; timestamp: number; priorityGwei: { slow: number; standard: number; fast: number } }>>` — JSON-RPC `eth_getBlockByNumber("latest")` + `eth_feeHistory(10,"latest",[10,50,90])`; primary `https://ethereum-rpc.publicnode.com`, fallback `https://eth.llamarpc.com`.
- `getPrice(fetchFn): Promise<Result<{ usd: number; change24h: number }>>` — CoinGecko `simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true`.
- `getYields(fetchFn): Promise<Result<YieldRow[]>>`, `YieldRow = { project: string; symbol: string; kind: "liquid-staking" | "restaking"; apy: number; tvlUsd: number; risk: string }` — from DefiLlama `https://yields.llama.fi/pools` (confirm current endpoint in api-docs.defillama.com), chain Ethereum, filtered to a curated `POOLS` map in `yields.ts` (Lido stETH, Rocket Pool rETH, Coinbase cbETH, Frax sfrxETH, Stader ETHx, ether.fi weETH, Renzo ezETH, Kelp rsETH, Swell swETH — match by project+symbol), each with a plain-language `risk` string; sorted by tvlUsd desc.
- `isRestricted(country: string | null): boolean` — true for null/unknown or in `RESTRICTED = ["GB"]`.
- Functions return JSON with `Cache-Control: public, max-age=` 10 (chain), 60 (price), 3600 (yields), `private, no-store` (geo). `/api/geo` returns `{ restricted: boolean }` from `request.cf?.country`.

- [ ] Step 1: Unit tests with stub `fetchFn`: chain parses hex fields (`0x10` block → 16, baseFee wei→gwei); primary failure falls through to fallback; both fail → `status:"unavailable"`; malformed JSON → unavailable; yields filter keeps only curated pools and drops non-Ethereum chains; price happy path; `isRestricted(null)===true`, `("GB")===true`, `("US")===false`.
- [ ] Step 2: `npx vitest run` → FAIL.
- [ ] Step 3: Implement lib + functions.
- [ ] Step 4: `npx vitest run` → PASS; `npx wrangler pages dev dist` then `curl localhost:8788/api/chain` returns `status` ok or unavailable (network-dependent; both acceptable).
- [ ] Step 5: Commit.

### Task 3: Homepage — live strip, generative hero, yield snapshot

**Files:**
- Create: `src/components/LiveStrip.astro`, `src/components/HeroCanvas.astro`, `src/components/YieldSnapshot.astro`, `src/scripts/live.ts`, `src/scripts/hero.ts`, `src/scripts/poll.ts`, `src/scripts/format.ts`; Modify: `src/pages/index.astro`; Test: `tests/unit/format.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- `createPoller(fn: () => Promise<void>, intervalMs: number, doc = document): { stop(): void }` — skips ticks while `doc.hidden`, runs immediately on becoming visible.
- `timeAgo(iso: string, now: number): string` ("just now", "12s ago", "3m ago"); `fmtUsd`, `fmtGwei` (2 decimals under 10, else 1).
- `live.ts` dispatches `window` event `ethfi:block` with `{ blockNumber, gasUsedRatio, baseFeeGwei }` on each new block; `hero.ts` listens.
- Hero: full-width canvas; each block adds a ripple ring at a drifting position, radius scales with `gasUsedRatio`, color interpolates sea→signal by baseFee (low→high); rings fade over ~60s; soft paper-grain background. Seeds ~8 synthetic rings from first fetch so it is never empty. Reduced motion: draw one static composition, no rAF.
- Page copy: H1 "Ethereum, plainly explained." subhead about independent tools and guides; "Start here" path (3 guide cards); yield snapshot top 5 by TVL linking to /yields.

- [ ] Step 1: Unit tests for `timeAgo`, `fmtGwei`, and `createPoller` (fake timers + fake doc: hidden → fn not called; visible → called).
- [ ] Step 2: E2E: home shows live strip with block number or "Data unavailable" within 8s (route-mock `/api/chain` both ways); with `reducedMotion: 'reduce'` the page evaluates `window.__heroAnimating === false`.
- [ ] Step 3: Run → FAIL. Step 4: Implement. Step 5: Run → PASS.
- [ ] Step 6: Screenshot at 1440 and 390 widths (deviceScaleFactor 2) to `docs/screenshots/`; **pause for owner look-and-feel review before Task 4.**
- [ ] Step 7: Commit.

### Task 4: /yields page

**Files:** Create `src/pages/yields.astro`, `src/scripts/yields.ts`; Test `tests/e2e/yields.spec.ts`

**Interfaces:** consumes `/api/yields` `Result<YieldRow[]>`.
- Table columns: Token, Protocol, Type, APY, TVL, Risk note; click-to-sort headers (APY, TVL) with `aria-sort`; source + "updated N ago"; explainer section (what liquid staking/restaking is, key risks: smart-contract, slashing, depeg, withdrawal delays); "Not financial advice" note. Table wrapper `overflow-x:auto`.
- [ ] Step 1: E2E with mocked API: 3 rows render; clicking APY sorts desc then asc; unavailable mock shows "Data unavailable".
- [ ] Step 2–4: FAIL → implement → PASS. Step 5: Commit.

### Task 5: /gas page

**Files:** Create `src/pages/gas.astro`, `src/scripts/gas.ts`, `src/lib/gasCost.ts`; Test `tests/unit/gasCost.test.ts`, `tests/e2e/gas.spec.ts`

**Interfaces:**
- `ACTIONS = [{id:"send",label:"Send ETH",gas:21000},{id:"erc20",label:"Send a token",gas:65000},{id:"swap",label:"Swap on a DEX",gas:150000},{id:"mint",label:"Mint an NFT",gas:120000}]`
- `costUsd(gasUnits: number, gwei: number, ethUsd: number): number` = gasUnits × gwei × 1e-9 × ethUsd.
- Page: three tiles (slow/standard/fast = baseFee + priority p10/p50/p90), cost table per action, sparkline of last ~30 blocks' base fee kept client-side, live updates via poller.
- [ ] Step 1: Unit `costUsd(21000, 10, 3000) ≈ 0.63`. E2E with mocks: tiles show gwei; cost table shows "$0.63" row for Send ETH at those values.
- [ ] Step 2–4: FAIL → implement → PASS. Step 5: Commit.

### Task 6: Guides

**Files:** Create `src/content.config.ts`, `src/content/guides/*.md` (7), `src/pages/guides/index.astro`, `src/pages/guides/[slug].astro`, `src/components/AffiliateLink.astro` (stub used here, completed in Task 7); Test `tests/e2e/guides.spec.ts`

**Interfaces:** frontmatter `{ title: string; summary: string; order: number; reviewed: date; affiliate: boolean }`. Guide slugs: `start-here`, `hardware-wallet`, `recovery-phrase`, `avoid-scams`, `staking-and-restaking`, `choosing-an-exchange`, `crypto-taxes-us`.
- Each guide 800–1500 words, plain language, factual, no hype words, "Last reviewed" date, "Not financial/tax advice" where relevant. Taxes guide cites IRS digital-assets page and Form 1099-DA; scams guide covers drainers, fake support, address poisoning, approval revocation.
- Layout: long-form editorial typography, reading time, table of contents for H2s.
- [ ] Step 1: E2E: /guides lists 7 cards in `order`; each guide page has H1, "Last reviewed", and when `affiliate: true` the commission notice.
- [ ] Step 2–4: FAIL → write → PASS. Step 5: Commit.

### Task 7: Trust pages, affiliates, geo gating

**Files:** Create `src/data/affiliates.ts`, `src/scripts/geo-gate.ts`, `src/pages/about.astro`, `src/pages/how-we-earn.astro`, `src/pages/disclaimer.astro`, `src/pages/privacy.astro`, `src/pages/domain.astro`; Modify `src/components/AffiliateLink.astro`; Test `tests/unit/affiliates.test.ts`, `tests/e2e/trust.spec.ts`

**Interfaces:**
- `AFFILIATES: Record<"ledger"|"trezor"|"koinly"|"cointracker"|"coinbase"|"kraken", { name: string; category: "wallet"|"tax"|"exchange"; officialUrl: string; affiliateUrl?: string }>`; `linkFor(id): string` returns `affiliateUrl ?? officialUrl`.
- `AffiliateLink.astro` props `{ id; children }` renders `rel="sponsored noopener"`; exchange category renders with `hidden` + `data-geo-gated`; `geo-gate.ts` fetches `/api/geo` and un-hides only on `{restricted:false}`.
- About: run by Dinosaur Dog, LLC; EEA credential exact phrasing per Global Constraints; why the site exists; how it earns; independence from ether.fi. Domain page: "ethfi.xyz has been privately held since 2019. For inquiries: hello@ethfi.xyz." Privacy: controller Dinosaur Dog, LLC; cookieless Cloudflare Web Analytics; no personal data collected.
- [ ] Step 1: Unit: `linkFor("ledger")` returns officialUrl when no affiliateUrl. E2E: exchange link hidden when `/api/geo` mocked `{restricted:true}`, when it errors, and with JS disabled; visible on `{restricted:false}`; about page contains the exact EEA phrase.
- [ ] Step 2–4: FAIL → implement → PASS. Step 5: Commit.

### Task 8: Polish, responsive, performance, deploy docs

**Files:** Create `README.md` (owner deploy + affiliate setup steps), `tests/e2e/responsive.spec.ts`; Modify as needed.
- [ ] Step 1: E2E: at 360px width every page has `scrollWidth <= clientWidth`.
- [ ] Step 2: Fix failures; run full `npx vitest run && npx playwright test --trace off` → all PASS.
- [ ] Step 3: Lighthouse (Chromium at `/opt/pw-browsers/chromium`) on home → performance ≥ 90, accessibility ≥ 95.
- [ ] Step 4: README: connect repo to Cloudflare Pages (build `npm run build`, output `dist`), enable DNSSEC, auto-renew, Web Analytics (paste token into `Base.astro` snippet), Email Routing for hello@ethfi.xyz, affiliate sign-up list, where to paste IDs.
- [ ] Step 5: Commit.
