# Outreach

Send from `hello@ethfi.xyz` (or `partners@ethfi.xyz`) with sender name "ethfi". Personalise the first line for each recipient with something specific about their site. One email per person; at most one short follow-up after a week; stop if there's no reply.

---

## (a) Gas widget email to crypto bloggers and newsletters

**Subject:** Free live gas widget for [site name]

> Hi [name or team],
>
> I read [specific post or section] on [site name]. [One sentence on why it was useful.]
>
> We run ethfi.xyz, an independent, plain-English Ethereum site, and we've made a small live gas card that's free for any site to embed. It shows the current base fee, whether now is a good time to send, and what a transfer costs in dollars. It sets no cookies, loads no trackers, and follows your reader's light or dark setting.
>
> It's one line of HTML:
>
> ```html
> <iframe src="https://ethfi.xyz/embed/gas" title="Ethereum gas now" width="340" height="140" style="border:0;max-width:100%" loading="lazy"></iframe>
> ```
>
> Preview: https://ethfi.xyz/widget
>
> The only request is that the small "via ethfi.xyz" link stays in place. There's nothing to sign up for. If it isn't a fit, no need to reply.
>
> Thanks,
> ethfi
> hello@ethfi.xyz

**Who to send to:** Ethereum-focused blogs, developer docs sites, wallet tutorial writers, small newsletters that already discuss gas or fees. Skip sites that compete with the widget (gas trackers) and sites that promote unlicensed or "guaranteed yield" products.

---

## (b) Tip to Ethereum newsletters

Week in Ethereum News has historically linked to community tools and accepted tips from readers. **Confirm it is still publishing and how it currently takes submissions before sending.** The same note works for other Ethereum newsletters; check that each is active and read a recent issue to see whether they include community tools.

**Subject:** Tip: ethfi.xyz, plain-English network conditions for newcomers

> Hi,
>
> A possible item for the newcomers or tools section: ethfi.xyz is an independent site that explains live Ethereum conditions in plain English. It shows base fee with dollar costs, an ATIS-style conditions line, staking and restaking yields each with a one-sentence risk, and a six-step checklist for first-time buyers. No wallet connect, no cookies. There's also a free embeddable gas widget.
>
> Disclosure: we operate it, and some hardware-wallet and tax-software links on it are labelled partner links (listed at ethfi.xyz/how-we-earn). Not affiliated with ether.fi.
>
> Link: https://ethfi.xyz
>
> Thanks for the newsletter,
> ethfi

---

## (c) ethereum.org community listing

ethereum.org is maintained in a public GitHub repository and accepts additions to some of its community and resource lists through pull requests. Which lists exist, and their criteria, change over time. Before opening a PR:

1. Read the current contributing docs in the ethereum.org repository and on ethereum.org (look for pages about adding products, resources or tools). Note any criteria about independence, open source, security, longevity and affiliate or referral links.
2. Find the specific page where a plain-English network-conditions site or a gas tool would fit, and check how existing entries are formatted.
3. Search open and closed issues/PRs for similar submissions. Some lists require an issue first rather than a direct PR; follow that process if so.
4. Be prepared for a "no". Sites with affiliate links or no source code may not qualify for some lists. Don't argue; thank the reviewers and close.

**PR title:** `Add ethfi.xyz to [list name]`

**PR description:**
> ### What
> Adds ethfi.xyz to [page / list name].
>
> ### About the site
> ethfi.xyz is an independent, plain-English view of Ethereum for newcomers: live base fee with dollar costs for common actions, network load, ETH price, staking and restaking yields each with a one-sentence risk, a six-step pre-flight checklist for first-time buyers (hardware wallet, recovery phrase offline, scam tells, taxes), a live staking queue, and thirteen short guides. A free embeddable gas widget is at https://ethfi.xyz/widget.
>
> ### Relevant criteria
> - No wallet connection, no signatures, no cookies, no ads. The site never asks for a recovery phrase.
> - Data sources are shown next to every number (public Ethereum node, CoinGecko, DefiLlama), with freshness; on failure it shows "Data unavailable".
> - Operated by Dinosaur Dog, LLC, an early member of the Enterprise Ethereum Alliance (2017). Not affiliated with ether.fi or the ETHFI token.
> - Disclosure: some hardware-wallet, tax-software and exchange links are labelled partner links; every partner and the operator's own financial interests are listed at https://ethfi.xyz/how-we-earn. The staking table earns nothing.
>
> ### Checklist
> - [ ] I have read the listing criteria for this page: [link]
> - [ ] Entry follows the existing format
> - [ ] [Any other items the template requires]
>
> Happy to adjust the description or placement.
