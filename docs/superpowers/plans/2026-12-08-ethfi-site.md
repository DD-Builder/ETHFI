# ethfi.xyz Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

Revised 2026-12-09 for the approved "Aura + instruments" look and the monetization plan.

**Goal:** A static, trustworthy Ethereum tools-and-guides site at ethfi.xyz with live chain data, run by Dinosaur Dog, LLC, earning from disclosed affiliate links and an email list.

**Architecture:** Astro static site on Cloudflare Pages. A thin `/api/*` layer of Pages Functions fetches and normalizes upstream data (RPC, CoinGecko, DefiLlama) with edge caching; a middleware fills `data-live` elements in the HTML at request time so crawlers see real numbers. Pure logic lives in `src/lib/` and is unit-tested without the network. Client code is small vanilla TS modules (no UI framework).

**Tech Stack:** Astro (latest), TypeScript, Vitest, Playwright (pre-installed Chromium), @fontsource (Archivo, Inter, JetBrains Mono), Cloudflare Pages + Functions, Wrangler (local preview), Buttondown API (email).

**Spec:** `docs/superpowers/specs/2026-12-08-ethfi-site-design.md` · **Look:** `docs/mockups/7-final.html`

## Global Constraints

- Footer on every page: "Independent — not affiliated with ether.fi or any exchange.", "Operated by Dinosaur Dog, LLC", sign-off "Fair winds."
- Wordmark "**eth**fi" lowercase + ring mark; tagline "Ethereum, plainly explained." No ".fi" dot styling.
- Tokens: `--bg #F3F4F1 --ink #16191A --soft #6F7774 --mint #12B593 --coral #F07A55 --amber #D99A1E` (+ text tints and dark-mode set from the spec). No black-and-purple.
- Fonts self-hosted: Archivo (wide) headings/numbers, Inter body, JetBrains Mono labels/data.
- No third-party scripts except Cloudflare Web Analytics; no cookies; no wallet connect; never ask for seed phrase/funds. Checklist progress in localStorage only.
- Never the words "guaranteed" or "safe" describing yields/products.
- Every live number shows source + "updated N ago"; failure shows "Data unavailable".
- Exchange affiliate links hidden unless `/api/geo` returns a non-restricted country (fail closed). Restricted list: `["GB"]`.
- Every page with affiliate links shows the commission notice; links use `rel="sponsored noopener"`.
- EEA credential phrased exactly: "an early member of the Enterprise Ethereum Alliance (2017)" linking to https://entethalliance.org/enterprise-ethereum-alliance-expands-dramatically-announcing-86-new-members/
- Aviation terms are self-explanatory or glossed in place.
- All motion disabled under `prefers-reduced-motion: reduce`; animation pauses when off-screen / tab hidden.
- WCAG AA contrast in light and dark; Lighthouse performance ≥ 90 on home.

## Review Focus

1. Upstream API down/slow/malformed → API returns `{status:"unavailable"}` with 200, UI shows "Data unavailable", no exceptions.
2. JS disabled or `/api/geo` fails → exchange links stay hidden; content readable.
3. 360px phone → no horizontal scroll on any page; tables scroll inside their own container.
4. Background tab → polling pauses and resumes.
5. Reduced motion → hero draws one static frame, `window.__heroAnimating === false`.
6. `/api/subscribe` with no secret → 503 `{ok:false, reason:"not-configured"}`; form shows "Signups open soon"; never leaks the key.
7. Middleware: HTML for `/` contains a real block number when upstream works, and is unchanged (placeholders) when it fails.

---

### Task 1: Scaffold, design system, layout, security headers
Files: `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/{Header,Footer,Atis,Logo}.astro`, `src/pages/index.astro` (placeholder), `public/_headers`, `public/favicon.svg`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`.
- `Base.astro` props `{ title; description; affiliate?: boolean }` — affiliate renders the commission notice.
- `_headers`: CSP (`default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'`), HSTS, nosniff, Referrer-Policy, Permissions-Policy; `/embed/*` overrides `frame-ancestors *`.
- [ ] Smoke test (wordmark, footer lines, headers) → FAIL → build → PASS → commit.

### Task 2: Data layer (lib + Pages Functions)
Files: `src/lib/{types,fetchJson,chain,price,yields,geo}.ts`, `functions/api/{chain,price,yields,geo}.ts`, `tests/unit/*`.
- `Result<T> = {status:"ok";data:T;source;updatedAt} | {status:"unavailable";source}`.
- `getChain(fetchFn)` → block, baseFeeGwei, gasUsedRatio, timestamp, priority p10/p50/p90 (publicnode → llamarpc fallback).
- `getPrice(fetchFn)` → usd, change24h (CoinGecko).
- `getYields(fetchFn)` → curated `POOLS` (Lido stETH, Rocket Pool rETH, Coinbase cbETH, Frax sfrxETH, Stader ETHx, ether.fi weETH, Renzo ezETH, Kelp rsETH, Swell swETH) each with a plain `risk` sentence; sorted by TVL.
- `isRestricted(country)` → true for null/unknown/`GB`.
- Cache-Control 10 / 60 / 3600 / no-store.
- [ ] Unit tests (hex parsing, fallback, both-fail, malformed, filtering, geo) → FAIL → implement → PASS → commit.

### Task 3: Homepage — hero globe, ATIS, readouts, live verdicts
Files: `src/components/{Hero,Orb,Readouts}.astro`, `src/scripts/{live,orb,poll,format,verdict}.ts`, tests.
- `createPoller(fn, ms, doc)`; `timeAgo`, `fmtUsd`, `fmtGwei`, `zulu(date)`, `natoLetter(block)`.
- `verdict(baseFeeGwei)` → `{level:"cavu"|"fair"|"marginal", word, line}` (CAVU < 2 gwei? thresholds in one place, see Task 5).
- `live.ts` dispatches `ethfi:block`; orb ripples per block, heading ring, tap tooltip; reduced motion → static frame.
- [ ] Unit + e2e (mocked API both ways; reduced motion) → FAIL → implement → PASS → screenshots → commit.

### Task 4: Home sections — Pre-flight checklist, Conditions, Range
Files: `src/components/{Checklist,Conditions,Range,Signup,TrustRow}.astro`, `src/scripts/{checklist,range}.ts`, `src/lib/stake.ts`.
- Checklist: 6 steps, challenge/response with dotted leaders, localStorage key `ethfi:preflight`, progress ring, "Bravo Zulu. Cleared for takeoff."; partner links via `AffiliateLink`.
- `stakeIncome(eth, apyPct, ethUsd)` → `{ethYr, usdYr}`.
- [ ] Unit (`stakeIncome`), e2e (checklist persists across reload; calculator updates) → PASS → commit.

### Task 5: /gas, /yields, /atis
- `gasCost.ts`: `ACTIONS` (21000 / 65000 / 150000 / 120000), `costUsd(gas, gwei, ethUsd)`.
- /gas: tiles, cost table, client sparkline, signup. /yields: sortable table with `aria-sort`, risk explainer. /atis: short explanation of the strip.
- [ ] Unit `costUsd(21000,10,3000)≈0.63`; e2e sort + unavailable → PASS → commit.

### Task 6: Affiliates, geo gate, trust pages
Files: `src/data/affiliates.ts`, `src/components/AffiliateLink.astro`, `src/scripts/geo-gate.ts`, `src/pages/{about,how-we-earn,disclaimer,privacy,domain}.astro`.
- `AFFILIATES` for ledger, trezor, koinly, cointracker, coinbase, kraken: `{name, category, officialUrl, affiliateUrl?, blurb}`; `linkFor(id)`.
- Exchange links render `hidden data-geo-gated`; un-hidden only on `{restricted:false}`.
- [ ] Unit + e2e (hidden on restricted / error / no-JS; visible otherwise; EEA phrase) → PASS → commit.

### Task 7: Guides + /wallets
Files: `src/content.config.ts`, `src/content/guides/*.md` (7), `src/pages/guides/{index,[slug]}.astro`, `src/pages/wallets.astro`.
- Frontmatter `{title, summary, order, reviewed, affiliate}`. 800–1500 words each, factual, dated; tax guide cites IRS digital-assets page and Form 1099-DA.
- /wallets: comparison table of current Ledger and Trezor models with plain verdicts; disclosed links.
- [ ] e2e (7 cards in order; Last reviewed; commission notice when affiliate) → PASS → commit.

### Task 8: Email signup + crawler-visible numbers
Files: `functions/api/subscribe.ts`, `src/lib/subscribe.ts`, `functions/_middleware.ts`, `src/lib/rewrite.ts`.
- `subscribe(email, env, fetchFn)` → validates, honeypot, POSTs to Buttondown `https://api.buttondown.com/v1/subscribers` with `Authorization: Token …`, tags `["weather","gas-alerts"]`; no key → `not-configured`.
- Middleware: for HTML responses on `/`, `/gas`, `/yields`, fill `[data-live]` from cached lib calls; on any failure pass the response through unchanged.
- [ ] Unit (validation, not-configured, upstream error mapping; rewrite values) → PASS → commit.

### Task 9: Embeddable gas widget
Files: `src/pages/embed/gas.astro`, `src/pages/widget.astro`.
- Tiny self-contained card (gas, verdict, "via ethfi.xyz" link, `target=_blank rel=noopener`), light/dark via `?theme=`.
- [ ] e2e (embed renders; widget page shows iframe snippet) → PASS → commit.

### Task 10: Polish, responsive, performance, owner README
- [ ] e2e: 360px no horizontal scroll on every page.
- [ ] Full `npx vitest run && npx playwright test --trace off` → PASS.
- [ ] Lighthouse on home → perf ≥ 90, a11y ≥ 95.
- [ ] README: Cloudflare Pages setup (build `npm run build`, output `dist`), DNSSEC, auto-renew, Web Analytics token, Email Routing for hello@ethfi.xyz, Buttondown secret, affiliate sign-up order (tax first) and where to paste IDs.
- [ ] Commit, push, open draft PR.
