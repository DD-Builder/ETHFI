# ethfi.xyz — Design Concept Market-Fit Analysis

Date: 2026-12-09 · Concepts reviewed: 1 Almanac, 2 Receiver, 3 Block Quilt,
4 Flight Deck, 5 Aura (mockups in `docs/mockups/`).

## 1. What the site has to win at

The site earns from three things, in order of likely value:

1. **Domain sale/lease** — the largest single number; helped by a site that
   looks premium, trustworthy and clearly independent.
2. **Affiliate commissions** — hardware wallets (Ledger ~10%, Trezor ~12–15%
   per sale), crypto-tax software (seasonal, Jan–Apr), exchanges (geo-limited,
   revenue share). All published figures are from affiliate blogs and vary.
3. **Email audience → sponsorships** (later) — crypto newsletter CPMs are
   quoted at roughly $20–28 (Bankless $20; calculators ~$28), with an
   unverified $85 finance/crypto average.

### Audiences

| Segment | What they want | Value to the site | Where they come from |
|---|---|---|---|
| **Newcomers / crypto-curious** | "Is this safe? What do I do first?" | Highest — every first wallet, exchange account, tax tool is a commission | Search + AI answers, mostly phone |
| **Active users** | "Is gas cheap now? Where's the best staking yield?" | Low direct conversion (already set up), but repeat visits, links, shares | Bookmarks, direct, social |
| **Sharers / press** | Something worth screenshotting | Backlinks, brand, sale value | Social |

Key implication: **money comes from newcomers on phones**, while **traffic
and links come from active users**. The winning design must be calm and
legible for the first group and useful enough for the second.

### Market conditions that shape the choice

- **Search clicks to informational articles are falling** (Google referrals to
  small publishers −60% YoY to June 2026; US crypto media traffic −33.5% in
  Q4 2025 while AI referrals rose). Tools, calculators and comparison/decision
  pages hold up better. → The site's live tools and comparisons are the moat;
  the look must make them *useful*, not just decorative.
- **AI crawlers don't run JavaScript.** Live numbers drawn only by scripts are
  invisible to ChatGPT/Claude/Perplexity. → Whatever design wins, the numbers
  and their plain-English verdicts must also be in the HTML.
- **Incumbents own raw data**: Etherscan (gas), DefiLlama (yields),
  ultrasound.money (supply). ethfi can't beat them on depth; it can beat them
  on **interpretation** ("Gas is low — a good time to send") and on
  **beginner trust**.
- **Trust forms before exploring**; trust signals belong above the fold. The
  only (small, dated) study found light layouts rated more trustworthy than
  dark ones. No rigorous finance data either way.

## 2. Scoring

Scores 1–5 (5 best). Weights reflect where the money is.

| Criterion (weight) | 1 Almanac | 2 Receiver | 3 Quilt | 4 Flight Deck | 5 Aura |
|---|---|---|---|---|---|
| Newcomer trust & clarity (25%) | 3 | 3 | 2 | 3 | **5** |
| Mobile fit (15%) | 2 | 3 | 3 | 2 | **5** |
| Built-in monetization paths (20%) | 2 | 2 | 2 | **5** | 3 |
| Usefulness / different from Etherscan & DefiLlama (15%) | 3 | 3 | 2 | **5** | 3 |
| Memorable / shareable (10%) | 4 | 4 | **5** | 4 | 3 |
| Premium feel for a domain sale (10%) | 3 | 3 | 3 | 3 | **5** |
| Upkeep & speed (5%) | 4 | 4 | 3 | 3 | 4 |
| **Weighted score** | **2.8** | **3.0** | **2.6** | **3.7** | **4.1** |

### Per-concept notes

**1. Almanac.** Memorable, but promises daily news the owner doesn't want to
write; the wide newspaper grid breaks on phones; reads old-fashioned rather
than modern. Owner rejected.

**2. Receiver.** Charming and very "alive" (split-flap, needles), but the
device metaphor holds one screen of content; everything below falls back to
generic cards. Little room to sell anything naturally. Owner rejected.

**3. Block Quilt.** Most artistic and shareable; colour blocks feel playful,
which undercuts "safe place for your money". Owner rejected.

**4. Flight Deck.** *Strengths:* the most genuinely useful concept. Warning
lights with plain-English captions, gauges with verdicts ("LOW · GOOD TIME"),
and especially the **pre-flight checklist** — "Before you buy crypto" — which
is the best conversion idea in any concept: each item naturally leads to a
guide and one disclosed partner (exchange, hardware wallet, tax tool). Aviation
= safety culture, which matches the brand promise. *Weaknesses:* dark, dense,
three-screen panel intimidates newcomers and collapses awkwardly on phones;
the price "attitude indicator" reads like a trading signal (a compliance and
trust risk for a site that promises no hype); highest build complexity.

**5. Aura.** *Strengths:* calm, modern, light; reads as premium and
trustworthy at a glance; works naturally on a phone (orb on top, readings
below); the "Since you arrived" log and orb make it feel alive without noise;
best for a future buyer's first impression. *Weaknesses:* the orb is beautiful
but decorative — it doesn't *tell* anyone anything yet; fewer obvious places to
earn; risks looking like a generic sleek tech site if it isn't given
something distinctive to do.

## 3. Recommendation

**Build Aura, and give it the Flight Deck's working parts.**

The two finalists fail in opposite directions: Flight Deck has the best
functions in the wrong body for the paying audience; Aura has the right body
with too little function. Combined, the site keeps Aura's calm, light,
phone-first look and adopts Flight Deck's checklist, verdict lights and
plain-English gauges — redrawn in Aura's visual language (hairlines, soft
glass, mint/coral), not as a dark cockpit.

Working name for the direction: **"Aura with instruments."**

## 4. Design changes to the winner

1. **Make the orb say something.** Add a one-line verdict under it that
   changes with the network: "Calm — a good time to send" / "Busy — consider
   waiting." Ripple size = block fullness, already true; label it. Tapping a
   ripple shows that block's details.
2. **Status chips under the headline** (from Flight Deck's warning lights):
   `● Network normal` `● Gas low` `● Restaking: read first`. Plain English,
   colour plus words (never colour alone).
3. **Pre-flight checklist as the core newcomer path** — "Before you buy
   crypto, 6 steps". Progress saved in the browser (local storage, no cookie,
   disclosed). Each step opens a guide; the guide ends with one clearly
   labelled partner option.
4. **Answer-first tools.** Gas page leads with "Is now a good time?" and dollar
   costs of common actions; yields page leads with "What would 1 ETH earn in a
   year?" and the risk in one sentence per option.
5. **Phone-first hero.** On phones: verdict + three numbers on top, orb
   smaller beneath, checklist next. Fewer orb points on low-power devices;
   pause animation when off-screen or tab hidden.
6. **Readable without JavaScript.** Server-render the latest numbers and
   verdicts into the HTML so search engines and AI answers can quote them.
7. **Automatic dark mode** for night-time visitors (same design, deep
   green-grey, not black/purple).
8. **Live share images.** Link previews on social show the current block,
   gas verdict and price — every share becomes an ad for the site.
9. **Keep one signature detail per page** so it doesn't feel generic: the
   orb on Home, a breathing gas "pressure ring" on Gas, yield rings on Yields.

## 5. Monetization improvements

| Change | Why it helps | Effort after launch |
|---|---|---|
| Checklist → one disclosed partner per step | Turns trust content into the conversion path, honestly | None |
| **Hardware-wallet comparison page** (Ledger vs Trezor vs others) | Comparison pages hold up best against AI answers; highest-intent visitors; ~10–15% commission | None (annual review) |
| **Launch before mid-January** with the crypto-tax guide + tax-tool partners | US tax season Jan–Apr is the peak window for tax-software affiliates | None |
| **Gas alerts by email** ("tell me when gas is low") | Builds an owned email list without writing anything; useful enough to share | None (automated) |
| **Automatic weekly "network weather" email** made from the data, not written articles | List stays warm; at ~5–10k subscribers, sponsor slots at ~$20–28 CPM become possible | None until sponsors; then occasional approval |
| Embeddable gas badge for other sites | Free backlinks → search rankings | None |
| No display ads | Ads would cut trust and clash with the design; crypto ad networks pay little | — |
| "Domain inquiries" link stays quiet in the footer; broker outreach once live | The premium look directly supports the asking price | Broker handles |

### Honest expectations (illustrative, not a forecast)

Assume 5,000 visits/month after 6–12 months of ranking. If 4% click a
hardware-wallet link and 4% of those buy at ~$150, that's 8 sales ≈ $120/month
from wallets; tax tools add a spike in Jan–Apr; exchange revenue varies by
country. A realistic first-year range is roughly **$50–500/month**, growing
with traffic and the email list. The domain sale remains the larger
opportunity, and this design helps it.

## Sources

- Google referrals −60% for small publishers: eMarketer,
  https://www.emarketer.com/content/ai-forces-publishers-rethink-search-dependent-revenue-models
- US crypto media traffic −33.5% Q4, AI referrals up: FXStreet,
  https://www.fxstreet.com/amp/cryptocurrencies/news/us-crypto-media-traffic-fell-335-in-q4-as-ai-referrals-rose-to-256-202601281847
- Comparison/decision pages hold up: Contently,
  https://contently.com/2026/04/27/ai-overview-traffic-impact/
- AI crawlers don't execute JavaScript: ZipTie, https://ziptie.dev/?p=1434
- Interactive tools in AI search: Search Engine Land,
  https://searchengineland.com/interactive-content-ai-optimized-search-success-451804
- Etherscan as the most-used gas tool: Spark,
  https://www.spark.money/tools/crypto-gas-tracker-comparison
- Crypto Briefing audience (82% male, 75% desktop, experienced):
  https://cryptobriefing.com/advertising/
- Newsletter CPMs: SenderCircle,
  https://sendercircle.com/guides/crypto-newsletter-advertising-rates ;
  Bankless, https://sponsors.bankless.com ; Voxbooster,
  https://voxbooster.com/blog/newsletter-sponsorship-statistics-2026/
- Hardware-wallet commissions: Bitbo, https://bitbo.io/tools/affiliate-programs/ ;
  Decentralized Masters,
  https://www.decentralizedmasters.com/research/best-crypto-affiliate-programs
- Light vs dark trust (KTH thesis, 2020):
  https://www.diva-portal.org/smash/get/diva2:1451272/FULLTEXT01.pdf
- Trust forms before exploring: Zurb,
  https://zurb.com/blog/why-financial-products-work-but-still-lose-trust ;
  trust signals above the fold: Freshysites,
  https://freshysites.com/web-design-development/best-financial-service-websites/
