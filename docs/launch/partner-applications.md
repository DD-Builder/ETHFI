# Partner programme applications

## Before you apply
- **Apply as Dinosaur Dog, LLC**, with the business address (registered agent, PO box or virtual mailbox, never a home address) and a role email such as `partners@ethfi.xyz`. Use "ethfi" as the contact name where a person's name isn't strictly required. The EIN goes only on tax forms.
- Many programmes run through affiliate networks (for example Impact, PartnerStack or similar). Check each company's own "affiliate" or "partners" page for the current network, commission terms and prohibited practices, and read the terms before accepting.
- Some programmes ask for traffic numbers. Give real figures from Cloudflare Web Analytics, or say the site has recently launched. Don't estimate or round up.
- When approved, paste the tracking link into `affiliateUrl` in `src/data/affiliates.ts` and check that the `terms` line on /how-we-earn still matches how the programme pays.
- Keep the exchange geo-gate in place (exchange links hidden in the UK and other restricted regions) and mention it on exchange applications.

## Order to apply, and where (checked December 10, 2026)
Terms below come from each company's own pages where possible. Confirm them in the programme's terms before accepting: they change.

| # | Programme | Where to apply | What we found |
|---|---|---|---|
| 1 | **Koinly** | Sign in to a Koinly account (made with the role email), then Affiliate in the app; overview at koinly.io/affiliate | 20% commission on reports bought through your link. Not for friends-and-family cashback. |
| 1 | **CoinTracker** | Through the Impact network (search "CoinTracker" in Impact's marketplace). The in-app referral programme (via Cello) is for individuals and is not the right fit | Terms vary by network; check in Impact. |
| 1 | **ZenLedger** | zenledger.io: look for "Affiliates" or "Partners" in the site footer; as an investor you may also be able to ask the company directly | Reported around 20% of paid plans; confirm in their terms. **Disclosed on the site as an investment** ("people connected to this site have invested in ZenLedger"). |
| 2 | **Trezor** | partners.trezor.io (linked from trezor.io/affiliate) | Up to 15% of the net order (excluding VAT and shipping), 30-day window, paid monthly in euros by wire or in BTC. |
| 2 | **Ledger** | affiliate.ledger.com (short form plus identity check) | About 10% base; check the cookie window in their terms, as sources disagree. |
| 3 | **Coinbase** | coinbase.com/affiliates, "Become an affiliate", which leads to Impact. Only ever enter details on coinbase.com or impact.com | Impact reviews by hand, usually in a few business days. |
| 3 | **Kraken** | kraken.com/affiliate, choose the media and affiliate track (via Impact), not the creator track | Kraken pre-approves sites and declines inactive ones, so apply after the site has some traffic. Rates negotiated per partner. |


### DeFi and next-wave programmes (researched December 10, 2026; not on the site yet)
Most DeFi protocols (Aave, Uniswap, Lido, Safe, Rabby, Rainbow, Revoke) don't pay websites. Those that do, roughly in order of fit:

| Programme | Fit on ethfi | Notes |
|---|---|---|
| **CoinLedger** | Fourth tax option on the tax and DeFi guides | Reported 25% recurring. |
| **Zerion** | Portfolio tracker for "DeFi, plainly" (tracking your positions) | Reported up to $40 per qualified user; apply directly. Don't promote its swap features. |
| **Robinhood**, **MoonPay** | Buying ETH | Via Impact. |
| **Gemini** | Exchange option | Via Impact. If added, state its Earn enforcement history (NYDFS, NYAG, CFTC) next to it. |
| **Nansen** | On-chain research | Reported 10% on subscriptions. |

Avoid: ether.fi (name conflict), MetaMask referrals (ownership interest), wallet "points" schemes, swap widgets or integrator fees (money-transmitter risk), and paid promotion of yield, lending or restaking products. To add a partner once approved: add it to `src/data/affiliates.ts`, the enum in `src/content.config.ts`, and the relevant entries in `src/data/nextSteps.ts`.

Tip: Coinbase, Kraken and CoinTracker all run through Impact, so one Impact account (as Dinosaur Dog, LLC) covers three of them.

---

## Shared text (reuse in every form)

**Website:** https://ethfi.xyz

**Site description (short):**
> ethfi.xyz is an independent, plain-English guide to Ethereum for newcomers and everyday holders. It shows live network conditions and what it costs to send in dollars, tracks the staking entry queue from the beacon chain, explains each staking token in plain words and compares their yields with a one-sentence risk for each, and walks first-time buyers through a six-step pre-flight checklist with thirteen short guides. Free tools include a gas tracker, an ETH/gwei/wei converter and fee calculator, and an embeddable gas widget. Operated by Dinosaur Dog, LLC, an early member of the Enterprise Ethereum Alliance (2017). Not affiliated with ether.fi.

**Audience:**
> People who are new to Ethereum or about to make their first purchase, and existing holders who want plain answers about fees, staking and security. Mostly English-speaking, with a focus on the US for tax content. The site is educational and conservative in tone: no price predictions, no trading signals, no "guaranteed" yields.

**Promotional methods:**
> - A comparison page (/wallets) and in-context links within relevant guides
> - A six-step pre-flight checklist on the home page, where each step links to a guide and, where relevant, to labelled partners
> - Thirteen evergreen guides (DeFi basics, exchanges, hardware wallets, recovery phrase, scams, staking, US taxes, Ethereum basics, gas fees, layer 2s, token approvals, a first transaction, ETFs vs holding ETH)
> - Free tools that bring search traffic: live gas tracker, unit converter and fee calculator, staking queue, staking tokens explainer
> - A weekly "network weather" report on the site and by RSS, and as an opt-in email (double opt-in) once email is switched on; it may include one labelled partner mention
> - A free embeddable gas widget that links back to the site (no partner links in the widget)
>
> We don't use paid search on brand terms, coupon or cashback sites, pop-ups, email to non-subscribers, incentivised clicks or social spam.

**Disclosure practices:**
> Every partner link is marked "partner" and uses rel="sponsored". Pages with partner links show a commission notice. One page (/how-we-earn) lists every partner, how each pays, and the operators' own financial interests. Partners don't pay for placement and don't review content. We never describe products or yields as "safe" or "guaranteed". No cookies, no wallet connect, no display ads.

---

## Koinly (apply first)
**Where Koinly appears:** the "Crypto taxes in the US: the basics" guide and checklist step 6 ("Know your tax duties"), alongside CoinTracker.

**Additional note:**
> Our tax guide explains in plain English what counts as taxable, how Form 1099-DA affects reporting, how staking income is treated, and why per-wallet cost basis matters. We present Koinly as one of two options for importing transactions and producing tax reports, and we encourage readers to check figures with a tax professional. We'll feature the guide in January as US filing season begins.

## CoinTracker (apply first)
**Where CoinTracker appears:** same placements as Koinly, side by side.

**Additional note:**
> Readers arrive at our tax guide from the newcomer checklist and from search. We list CoinTracker as one of three tax-software options with a plain description of what it does, without ranking either as "best". We'll highlight the tax guide in January.

## ZenLedger
**Where ZenLedger appears:** the US tax guide and checklist step 6, side by side with Koinly and CoinTracker. Each placement carries the disclosure that people connected to the site have invested in ZenLedger; /how-we-earn says the same.

**Additional note:**
> We list ZenLedger as one of three tax-software options with a plain description, without ranking any as "best". We disclose our own investment in the company next to every mention, as the FTC expects.

## Trezor
**Where Trezor appears:** /wallets (Ledger vs Trezor comparison), the hardware-wallet setup guide, checklist step 3 ("Get a hardware wallet").

**Additional note:**
> Our comparison describes Trezor fairly: open-source firmware you can verify, best suited to computer use. We tell readers to buy only from the official store or an authorised reseller, never second-hand, and to reject any device that arrives with a recovery phrase already written down.

## Ledger
**Where Ledger appears:** same placements as Trezor, side by side.

**Additional note:**
> Our comparison presents Ledger for readers who want Bluetooth for phone use, a large touchscreen or the broadest coin support. We say both makers are reputable and send readers only to the official store. The recovery-phrase guide reinforces safe setup.

## Coinbase
**Where Coinbase appears:** "How to choose a crypto exchange" guide and checklist step 2 ("Choose a licensed exchange"), alongside Kraken.

**Additional note:**
> We only list licensed, well-established exchanges and explain what to check before signing up (licensing, fees, custody). Exchange links are hidden by default and shown only after a geo check confirms a non-restricted region; they never appear to UK visitors. Our /how-we-earn page discloses that people connected to the site own Coinbase shares, and we note this next to every Coinbase link.

## Kraken
**Where Kraken appears:** same placements as Coinbase, side by side.

**Additional note:**
> We list Kraken as a licensed, long-established exchange with a plain description of fees and custody. Exchange links are geo-gated (hidden in the UK and other restricted regions, failing closed), and we encourage readers to move long-term holdings to a hardware wallet.
