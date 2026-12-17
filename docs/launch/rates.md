# Launch kit: DeFi lend and borrow rates (ethfi.xyz/rates)

Ready-to-paste copy for promoting the rates page. Same rules as the rest of this kit: neutral voice, no personal details, always disclose it's your site, and never say "safe", "guaranteed" or "risk-free".

**Before you post:** open https://ethfi.xyz/rates and copy today's numbers into the drafts below where you see `[ ]`. Posting stale numbers is the fastest way to lose trust.

---

## Why people will share this page

- It answers a question people ask every day ("what does USDC pay on Aave right now?") in one look, across apps, without connecting a wallet.
- It shows the **borrow** side and **how full each pool is**, which most rate lists skip.
- The **borrowing check** ("how far can ETH fall before I'm liquidated?") is useful to anyone with a loan open, and it's the kind of thing people bookmark.
- It's honest: reward-token boosts are shown separately and every row says it's variable. That's what DeFi communities trust.

---

## Order of play (one or two a day, not all at once)

| Day | Where | What |
|---|---|---|
| 1 | r/ethfinance Daily General Discussion | Short comment (below) |
| 1 | X, Bluesky, Farcaster | Launch post with a screenshot of the table |
| 2 | r/defi | Standalone post (check rules first) |
| 3 | Newsletter and blogger emails | Widget pitch (below), 5–10 a day, personalised |
| 4 | r/ethereum | Only if self-promotion is allowed that week; otherwise skip |
| Every Monday | X, Bluesky, Farcaster | "Rates Monday" post with that week's numbers |

Stay and answer every comment for the first few hours. Corrections are a gift: fix them on the site and say so in the thread.

---

## r/ethfinance (Daily General Discussion comment)

> Made a simple page for something I kept checking across tabs: what the big lending apps on mainnet pay and charge right now. Aave, Spark, Compound plus the Sky savings rate, for ETH, USDC, USDT, DAI and USDS, with how full each pool is.
>
> Today: stables lend [ ] and borrow [ ]; ETH lends [ ], borrows [ ]. Staking still beats lending ETH.
>
> There's also a borrowing check: put in your ETH and loan, and it shows how far ETH can drop before you hit the limit.
>
> ethfi.xyz/rates. Interest only, with reward-token boosts shown separately, from DefiLlama's public data. No wallet connect, no cookies. My site; I earn nothing from any of the apps listed.

---

## r/defi

**Check first:** the sidebar and any pinned self-promotion rules. Use the right flair if one is required.

**Title:** `Live lend/borrow rates for ETH and stablecoins on Aave, Spark and Compound, with pool utilization and a liquidation-distance check`

**Body:**
> I wanted one page that shows what the main mainnet lending markets actually pay and charge, without the reward-token boosts mixed in. So I built one:
>
> - Lend and borrow APY for ETH, USDC, USDT, DAI and USDS on Aave, Spark and Compound, plus the Sky savings rate
> - How much of each pool is lent out (above ~90%, rates spike and withdrawals can wait)
> - A borrowing check: your ETH and your loan in, and out comes the ETH price where you'd hit the max loan-to-value, plus the drop that takes
> - Staking yield alongside for comparison
>
> As of today: stablecoins lend [ ] / borrow [ ], ETH lends [ ] / borrows [ ].
>
> Only main markets over $5M; reward tokens are shown separately; data from DefiLlama's public API, refreshed hourly. No wallet connect, no tracking cookies.
>
> https://ethfi.xyz/rates
>
> Disclosure: it's my site. I'm not affiliated with any of these apps and earn nothing from them. Feedback welcome, especially on which markets you'd want added.

**Likely questions, with honest answers:**
- *"Why not Morpho / Fluid / Euler?"* Their markets are many small isolated vaults with different risk settings, so one number per asset would mislead. They may be added as a separate section later.
- *"Why exclude rewards?"* Reward tokens can stop or fall in price. They're shown on the row, just not mixed into the main rate.
- *"How do you make money?"* Labelled partner links for hardware wallets and tax software, listed on /how-we-earn. Nothing from the lending apps.

---

## X / Bluesky / Farcaster

Attach a screenshot of the table (desktop, light mode). Keep each post under 280 characters.

**Launch post:**
> What DeFi lending pays right now, mainnet, interest only:
>
> Stablecoins: lend [ ], borrow [ ]
> ETH: lend [ ], borrow [ ]
> Staking ETH: [ ]
>
> Aave, Spark, Compound, plus the Sky savings rate, with how full each pool is.
>
> ethfi.xyz/rates

**Follow-up 1 (the borrowing check):**
> Borrowing against ETH? Before you do, see how far ETH can fall before you hit the limit.
>
> 5 ETH, $5k borrowed, 81% max LTV: the limit hits at ~$[ ], a [ ]% drop.
>
> Free, no wallet connect: ethfi.xyz/rates#bc-h

**Follow-up 2 (the insight):**
> Why does lending ETH pay less than staking it?
>
> Few people borrow ETH. Most ETH in lending pools is collateral for stablecoin loans. So ETH lends at ~[ ] while staking pays ~[ ].
>
> ethfi.xyz/rates

**Follow-up 3 (utilization):**
> The number most rate lists skip: how full the pool is.
>
> Above ~90% lent out, rates spike and lenders can wait to withdraw. [Pool] is at [ ]% today.
>
> ethfi.xyz/rates

**Weekly "Rates Monday" template:**
> Rates Monday, [date]. Mainnet DeFi, interest only:
> Stables lend [ ] / borrow [ ]
> ETH lend [ ] / borrow [ ]
> Sky savings rate [ ]
> Fullest pool: [ ] at [ ]%
> Live: ethfi.xyz/rates

The weekly network weather email now includes a lending line automatically, so the Monday email and the Monday post go out together.

---

## Newsletter and blogger email (widget pitch)

Send from hello@ethfi.xyz. Personalise the first line every time; never send it in bulk. Good targets: weekly DeFi and Ethereum newsletters, people who write "best stablecoin yields" posts, and Ethereum explainer blogs.

**Subject:** Free live DeFi rates card for [publication]

> Hi [name],
>
> I read [specific recent issue or post]: [one honest sentence about it].
>
> I run ethfi.xyz, an independent site that explains Ethereum in plain English. I've just made a small, free card that shows what Aave, Spark, Compound and the Sky savings rate pay to lend and charge to borrow, for stablecoins and ETH. It updates hourly. It's one line of HTML, sets no cookies, does no tracking, and follows your reader's light or dark mode:
>
> https://ethfi.xyz/widget
>
> If you ever write about yields, it might save you updating numbers by hand. There's also a full table with pool utilization and a liquidation-distance check at https://ethfi.xyz/rates, if a link is more useful.
>
> No strings attached, and I'm not affiliated with any of those apps.
>
> Thanks,
> ethfi

---

## Search: what this page should rank for

Search engines find the page through the sitemap listed in robots.txt, and Bing, Yandex and others are pinged through IndexNow on every deploy. Once Search Console is verified (Cloudflare step 8), use **URL Inspection → Request indexing** on `https://ethfi.xyz/rates`.

The page and its FAQ are written to answer these searches. Track them in Search Console after a few weeks:
- defi lending rates / stablecoin lending rates
- aave usdc rate / aave eth borrow rate
- spark savings rate / sky savings rate susds
- usdc interest rate defi / usdt lending rate
- borrow against eth / eth liquidation calculator / loan to value crypto
- what is utilization defi / why is borrow rate higher than supply rate

AI assistants (ChatGPT, Claude, Perplexity) read `/llms.txt`, which now lists the rates page.
