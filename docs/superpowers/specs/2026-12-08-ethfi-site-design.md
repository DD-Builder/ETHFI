# ethfi.xyz — Design

Date: 2026-12-08 · Status: approved 2026-12-08 · Revised 2026-12-09 (final look
"Aura + instruments" approved by owner; monetization plan from
`docs/analysis/2026-12-09-design-market-fit.md`)

## Intent

The owner has held ethfi.xyz since 2019-08-20 (ICANN "Created" date), predating
ether.fi (founded ~2022) and its ETHFI token (March 2024). They want the domain
to earn passive income and be genuinely useful to Ethereum users, without
building a crypto product and without anything scammy. Zero ongoing time at
first; more effort may come later. A sale or lease of the domain (via an
anonymous broker, once the site is live) runs in parallel and is not part of
this build.

## Goals

- An independent, trustworthy Ethereum tools-and-guides site that runs with no
  upkeep.
- Earns modest affiliate income from clearly disclosed links to reputable,
  licensed companies.
- Feels alive: live network data visibly moving on every visit.
- Clean, modern, distinctive look; a portfolio-grade property that supports a
  future sale.
- Room to grow later (newsletter, news) without a rebuild.

## Non-goals

- No crypto product: no wallet connection, no transactions, no token, no custody.
- No news coverage or AI-written filler articles.
- No user accounts, comments, or database.
- No paid ads in v1.

## Anti-goals (would be failure even if it "works")

- Anything that looks like, or invites confusion with, ether.fi.
- Undisclosed affiliate links, hype ("earn 20%!", "guaranteed", "safe"), fake
  urgency, sponsored content disguised as advice, unlicensed/offshore exchanges.
- Stale data shown as current; broken pages when a data source fails.
- Tracking cookies, pop-ups, or anything that asks for a seed phrase, funds, or
  a wallet signature.
- Black-and-purple "crypto" aesthetic.

## Trust rules (owner-approved)

1. Own brand; "Independent — not affiliated with ether.fi or any exchange" in
   every page footer. About page states who runs it, why, and how it earns.
2. Commission notice at the top of any page containing affiliate links; one
   page listing every partner.
3. Only well-known, licensed companies. Exchange promotion hidden for UK
   visitors (builder's call on scope: exchange affiliate links/CTAs, the
   exchange section of the "Choosing an exchange" guide's links, and exchange
   rows on /how-we-earn). Fails closed: exchange links are hidden until
   `/api/geo` confirms a non-restricted country, so no-JS or API failure hides
   them. Restricted countries live in a config list (UK only in v1).
4. Every live number shows its source and "updated N ago"; risk notes on
   yields; failure shows "data unavailable", never stale numbers silently.
5. No wallet connect, no seed phrase, no pop-ups, no ad-tracking cookies.
   Privacy-friendly analytics only (Cloudflare Web Analytics, cookieless).
6. Static site, HTTPS, strict security headers (CSP, HSTS, etc.), DNSSEC.

## Approaches considered

- **A. For-sale landing page only** — trivial, earns nothing, reads as parked.
- **B. Evergreen tools + guides site, own brand, domain-inquiries link** —
  chosen by owner. Earns from day one, AI-search-resistant (tools hold traffic
  better than articles), zero upkeep, supports a sale.
- **C. B + automated headline feed** — adds breakage and licensing risk for
  little SEO value; deferred.

## Brand & aesthetic (owner-approved 2026-12-09)

Reference mockup: `docs/mockups/7-final.html` (screens in `docs/mockups/screens/7-*`).

- **Name:** wordmark "**eth**fi" in lowercase, wide sans, "eth" heavier, with a
  thin ring mark. Tagline "Ethereum, plainly explained." No ".fi"-style dot, no
  resemblance to ether.fi's logo or colors.
- **Direction — "Aura + instruments":** a calm, light, living surface. A
  slowly turning globe of points (the network) sits in soft mint/coral light;
  around it, precise instrument readouts. Glass cards, generous whitespace.
- **Palette (light):** background `#F3F4F1`, ink `#16191A`, soft text
  `#6F7774`, mint `#12B593` (healthy / go), coral `#F07A55` (activity / risk),
  amber `#D99A1E` (caution). Text tints: mint `#0B7A63`, coral `#B4482A`, amber
  `#8C6210`. **Dark mode** follows the system: background `#0F1614` (deep
  green-black), ink `#E7EEEB`, brighter tints. Never black-and-purple.
- **Type (self-hosted):** Archivo, wide (stretch ~118%, weights 200/500) for
  headings and big numbers; Inter 300/400 for body; JetBrains Mono for labels,
  data and source lines.
- **Alive:** the hero globe (Fibonacci sphere, ~1400 points, 700 on phones)
  pulses a ripple for each real block (size = how full the block was) and
  draws short coral arcs for activity. Tap a ripple to see that block. A plain
  verdict sits under it ("Calm — a good time to send"). Status chips in the
  hero change with live data. Paused when off-screen or tab hidden; static
  frame under `prefers-reduced-motion`.
- **Aviation, subtly (owner-approved theme):**
  - ATIS-style strip under the header: "ETHFI INFORMATION BRAVO · BLOCK … ·
    BASE FEE … · LOAD … · ETH … · CAVU — GOOD TIME TO SEND", with a "What's
    this?" link explaining it.
  - Zulu time in the header status ("Live · mainnet · 1432Z").
  - A heading ring (HSI-style ticks, N/E/S/W, lubber line, "HDG ###") turns with
    the globe.
  - Section eyebrows: "01 · Pre-flight" (checklist), "02 · Conditions" (gas),
    "03 · Range" (yields).
  - Checklist in challenge/response style with dotted leaders
    (e.g. "Recovery phrase …… OFFLINE"); completion reads "Bravo Zulu. Cleared
    for takeoff."
  - Gas verdict "CAVU." with the gloss "Ceiling and visibility unlimited —
    pilot shorthand for perfect conditions"; "Fair." or "Marginal." otherwise.
  - "Log · since you arrived" block feed; footer sign-off "Fair winds."
  - Rule: every aviation term is either self-explanatory or glossed in place;
    never in a way that hides meaning from a newcomer.
- Quality bar: responsive from 360px phones up, WCAG AA contrast in both
  modes, Lighthouse performance ≥ 90.

## Operator (owner-decided)

The site is run by **Dinosaur Dog, LLC**. About, privacy (data controller) and
/domain name the company, not the owner personally. Verifiable credential:
Dinosaur Dog was among the 86 members announced by the Enterprise Ethereum
Alliance on 2017-05-22 (entethalliance.org). Phrase it as "an early member of
the Enterprise Ethereum Alliance (2017)" with a link to that announcement —
not "charter"/"founding" member (the founding cohort was February 2017) and
not current membership unless the owner confirms it. Contact is a role address
(e.g. hello@ethfi.xyz) via Cloudflare Email Routing.

### Owner decisions, 2026-12-09
- **Anonymity:** the owner stays anonymous. No personal name, photo, bio, or
  identifying personal history anywhere on the site. Credentials are stated at
  company level only (EEA May 2017; consulting since 2017; clients in Japan,
  Europe and the US; conference speaking; trading-systems work). Avoid details
  that are searchable back to a person (event names, cities, client names).
- **Disclosed interests:** people connected to the site own Coinbase shares, and
  Consensys shares (with an employment tie there). Disclosed on
  /how-we-earn, next to every Coinbase link or mention, and next to any future
  MetaMask/Consensys mention.

## Pages (v1)

- **Home** — ATIS strip, hero (headline, live status chips, globe, verdict),
  readouts (block, base fee, send cost, ETH, log), then three sections:
  - **01 · Pre-flight** — a 6-step "before you buy any ETH" checklist that
    remembers progress (localStorage only, no cookie). Steps that need a tool
    carry one disclosed partner each: buy (Coinbase / Kraken, geo-gated),
    hardware wallet (Ledger / Trezor), taxes (Koinly / CoinTracker).
  - **02 · Conditions** — "Is now a good time to send?" with answer, base-fee
    gauge, cost of common actions, and the email signup.
  - **03 · Range** — "If I stake [n] ETH" calculator over curated pools:
    ETH/yr, $/yr, and one sentence of risk per row; links to /yields.
  - Trust three-up (independent · disclosed · no wallet connect) and footer.
- **/yields** — full staking & restaking comparison (on-chain liquid staking
  and restaking tokens only), APY, TVL, type, plain risk notes, sortable,
  source + timestamp. ether.fi products appear only as neutral data rows.
- **/gas** — live gas (slow/standard/fast), cost table, recent base-fee
  sparkline, "best time of day" note, signup for gas-low alerts.
- **/wallets** — hardware-wallet comparison (Ledger, Trezor models): price
  band, chip, open-source firmware, screen, coins, our plain take; disclosed
  affiliate links. Highest-commission page; written to be genuinely useful.
- **/guides** — 7 evergreen guides: Start here; Set up a hardware wallet;
  Protect your recovery phrase; Spot and avoid scams & wallet drainers;
  Staking and restaking explained; Choosing an exchange; Crypto taxes (US).
  Dated "last reviewed" stamps; owner reads before launch. The tax guide
  must ship before mid-January (tax tools' season runs January–April).
- **/embed/gas** + **/widget** — a small embeddable gas card (iframe) other
  sites can paste, linking back; /widget shows the snippet. Earns backlinks.
- **/about**, **/how-we-earn** (every partner + disclosure), **/disclaimer**,
  **/privacy**, **/domain** (privately held since 2019; mailto for inquiries),
  **/atis** (what the strip means, short).

## Monetization (v1)

Ranked by expected value; all disclosed, all optional to the reader.

1. **Hardware wallets** (Ledger ~10%, Trezor ~12–15%): /wallets, the
   checklist step, the hardware-wallet and recovery-phrase guides.
2. **Tax software** (Koinly, CoinTracker): tax guide + checklist step; seasonal
   peak January–April.
3. **Exchanges** (Coinbase, Kraken): checklist step and exchange guide only;
   hidden for UK visitors; fail closed.
4. **Email list** — one signup ("Weekly network weather + gas-low alerts"),
   double opt-in through **Buttondown** (free tier, API). The form posts to
   `/api/subscribe`, which forwards to Buttondown with a server-side secret;
   if the secret isn't set, the form shows "Signups open soon" instead of
   failing. Weekly email and alerts are sent by a small scheduled Cloudflare
   Worker (phase 2, after the list exists). Later revenue: one clearly
   labelled sponsor slot per email once the list is large enough.
5. **Backlinks** via the embeddable gas widget, raising search traffic for
   everything above.

Not in v1: display ads, sponsored articles, paid placements in /yields.

## Architecture

- **Astro** static site (Markdown content collections for guides), deployed on
  **Cloudflare Pages** (free tier), with **Pages Functions** for a small
  `/api/*` layer:
  - `/api/chain` — latest block, base fee, gas used (public Ethereum RPC).
  - `/api/price` — ETH/USD (CoinGecko public endpoint).
  - `/api/yields` — DefiLlama yields, filtered server-side to the curated ETH
    staking/restaking pools, trimmed to a small JSON.
  - `/api/geo` — returns the visitor's country from Cloudflare's header (for
    the UK exchange-link rule).
  - Responses edge-cached (seconds for chain/price, ~1 h for yields). Each
    upstream has a fallback provider where a free one exists; on failure the
    API returns an explicit unavailable state.
  - `/api/subscribe` — POST email → Buttondown (env `BUTTONDOWN_API_KEY`),
    double opt-in, honeypot field, returns `{ok}` or a clear error.
- **Numbers in the HTML:** AI crawlers and link previews don't run JS, so
  `functions/_middleware.ts` uses HTMLRewriter to fill elements marked
  `data-live="…"` with current cached values (block, base fee, ETH price, top
  yields) at request time. If data is unavailable it leaves the "—"
  placeholder. Client JS then keeps them moving.
- Client pages poll `/api/chain` ~every 12 s while visible (pause when tab is
  hidden).
- `/embed/*` is the only path allowed to be framed (`frame-ancestors *`);
  everything else is `frame-ancestors 'none'`.
- **Affiliates** live in one config file. Until the owner has joined a
  program, each link points to the company's plain official URL (no tracking)
  — so the site is honest and functional before any sign-ups.
- Security headers via Cloudflare Pages `_headers`; no third-party scripts
  except Cloudflare Web Analytics.

## Owner tasks (outside the code)

- Connect the GitHub repo to Cloudflare Pages; enable DNSSEC, auto-renew, and
  Web Analytics; set up Email Routing for an inquiries address.
- Apply to affiliate programs (Ledger, Trezor, Koinly/CoinTracker, Coinbase,
  Kraken) and paste IDs into the config — tax partners first, before January.
- Create a Buttondown account and add `BUTTONDOWN_API_KEY` as a Pages secret.
- Read the guides before launch.
- Later: engage a broker for anonymous outreach.

## Left to the builder

Exact font choice within the families above, component structure, which
public RPC / fallback providers, exact pool list for yields, chart/animation
implementation details, test approach.
