# ethfi.xyz — Design

Date: 2026-12-08 · Status: approved 2026-12-08 (homepage look to be reviewed first)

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

## Brand & aesthetic (builder's call, stated for owner review)

- **Name:** wordmark "ethfi" in lowercase with the tagline "Ethereum, plainly
  explained." No ".fi"-style dot, no resemblance to ether.fi's logo or colors.
- **Direction — "editorial instrument":** the feel of a well-made financial
  newspaper crossed with a precision instrument. Light, warm, calm, generous
  whitespace; data set in a monospaced face like a live readout.
- **Palette:** warm paper background (~#F5F1E8), deep ink text (~#16140F),
  primary accent a deep sea-green/teal (~#0E5E58), live/signal accent a warm
  vermilion (~#E5532D) used sparingly for "live" pulses, muted sand/stone for
  rules and cards. An optional dark mode uses deep green-black ink tones, not
  black/purple.
- **Type:** expressive serif for headlines (e.g. Fraunces or Instrument Serif),
  clean grotesk for body (e.g. Inter / Geist), monospace for numbers (e.g.
  JetBrains Mono / Geist Mono). Self-hosted, no Google Fonts requests.
- **Alive:** the homepage hero is generative art driven by the real chain —
  each new Ethereum block (~every 12 s) arrives as a ripple/stroke on a canvas,
  sized by how full the block was, colored by gas price. A live strip shows
  block number, gas (gwei) and ETH price ticking with subtle transitions and a
  pulsing "live" dot. Numbers animate between values. All motion respects
  `prefers-reduced-motion` (static render instead).
- Quality bar: responsive from phone to desktop, accessible contrast (WCAG AA),
  Lighthouse performance ≥ 90.

## Operator (owner-decided)

The site is run by **Dinosaur Dog, LLC**. About, privacy (data controller) and
/domain name the company, not the owner personally. Verifiable credential:
Dinosaur Dog was among the 86 members announced by the Enterprise Ethereum
Alliance on 2017-05-22 (entethalliance.org). Phrase it as "an early member of
the Enterprise Ethereum Alliance (2017)" with a link to that announcement —
not "charter"/"founding" member (the founding cohort was February 2017) and
not current membership unless the owner confirms it. Contact is a role address
(e.g. hello@ethfi.xyz) via Cloudflare Email Routing.

## Pages (v1)

- **Home** — live-chain hero art, live strip, staking-yield snapshot (top
  options), "Start here" path, featured guides, trust statement.
- **/yields** — staking & restaking comparison: on-chain liquid staking and
  restaking tokens only (DefiLlama has no free feed for exchange-account
  staking, and hand-maintained rates would go stale — builder's call to drop
  them), showing APY, TVL, type, and plain-language risk
  notes; sortable; source + timestamp. ether.fi products may appear as neutral
  data rows like any other protocol, never featured.
- **/gas** — live gas tracker (slow/standard/fast) and estimated USD cost of
  common actions (send ETH, ERC-20 transfer, swap, NFT mint).
- **/guides** — 7 evergreen guides: Start here (what Ethereum is); Set up a
  hardware wallet; Protect your recovery phrase; Spot and avoid scams &
  wallet drainers; Staking and restaking explained (incl. risks); Choosing an
  exchange; Crypto taxes basics (US). Written carefully, factual, dated, with
  "last reviewed" stamps; owner should read them before launch.
- **/about**, **/how-we-earn** (affiliate list + disclosure), **/disclaimer**
  (not financial advice), **/privacy**, **/domain** (short note that the
  domain is privately held since 2019 and a mailto for inquiries).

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
- Client pages poll `/api/chain` ~every 12 s while visible (pause when tab is
  hidden).
- **Affiliates** live in one config file. Until the owner has joined a
  program, each link points to the company's plain official URL (no tracking)
  — so the site is honest and functional before any sign-ups.
- Security headers via Cloudflare Pages `_headers`; no third-party scripts
  except Cloudflare Web Analytics.

## Owner tasks (outside the code)

- Connect the GitHub repo to Cloudflare Pages; enable DNSSEC, auto-renew, and
  Web Analytics; set up Email Routing for an inquiries address.
- Apply to affiliate programs (Ledger, Trezor, Koinly/CoinTracker, Coinbase,
  Kraken) and paste IDs into the config.
- Read the guides before launch.
- Later: engage a broker for anonymous outreach.

## Left to the builder

Exact font choice within the families above, component structure, which
public RPC / fallback providers, exact pool list for yields, chart/animation
implementation details, test approach.
