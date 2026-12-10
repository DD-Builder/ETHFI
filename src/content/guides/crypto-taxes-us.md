---
title: "Crypto taxes in the US: the basics"
summary: "How the IRS treats crypto, which actions are taxable, what records to keep, and how the new Form 1099-DA reporting works."
order: 7
reviewed: 2026-12-09
affiliate: true
partners: [koinly, cointracker, zenledger]
---

In the US, crypto is taxed. The rules are not as strange as they first appear, but they do catch people out, usually because they did not realize a particular action counted as a sale.

This guide covers the basics for individuals. It is general information, not tax advice. Tax law changes, and your situation may have details that change the answer. For anything significant, check the [IRS digital assets page](https://www.irs.gov/filing/digital-assets) and consider speaking with a tax professional.

## How the IRS sees crypto

The IRS treats digital assets, including ETH, as **property**, not currency. That one idea explains most of the rules.

When you dispose of property, you compare what you got for it with what you paid for it. The difference is a capital gain or a capital loss. When you receive property as payment or as a reward, its fair market value is generally income.

### The yes/no question on Form 1040

Near the top of Form 1040 there is a question asking whether, during the year, you received digital assets (as a reward, award or payment) or sold, exchanged or otherwise disposed of them. You must answer it every year.

If you only bought crypto with dollars and held it, the answer is generally "no." If you sold, swapped, spent or earned crypto, it is generally "yes." Check the current form instructions for the exact wording and examples.

## What is taxable and what is not

| Generally taxable | Generally not taxable |
|---|---|
| Selling crypto for dollars | Buying crypto with dollars and holding it |
| Trading one crypto for another, including ETH for a token | Moving crypto between wallets you own |
| Spending crypto on goods or services | Giving a gift within the annual gift exclusion |
| Earning crypto as pay, staking rewards, mining or most airdrops | Simply holding while the price goes up or down |

A few points in more detail:

- **Trading one crypto for another is a sale.** Swapping ETH for a stablecoin or another token is treated as selling the ETH at its market value. Many people miss this.
- **Staking rewards are income.** Under Revenue Ruling 2023-14, staking rewards are taxable income in the year you gain control of them, meaning you can sell or move them. The amount is their fair market value at that time. That value becomes your cost basis. See [Staking and restaking, explained](/guides/staking-and-restaking) for how different staking tokens pay rewards.
- **Mining and airdrops** are generally income at fair market value when you receive them and can control them.
- **Gifts.** Giving crypto as a gift is generally not taxable to you if it stays within the annual gift tax exclusion, which is adjusted most years. Larger gifts may require a gift tax return, though tax is rarely owed. The recipient generally takes on your cost basis.
- **Moving between your own wallets** is not a sale. Keep records showing both wallets are yours. Network fees paid along the way can have their own tax treatment, which is one of the grey areas worth asking a professional about.

## Short-term and long-term gains

How long you held the asset changes the tax rate.

- **Short-term:** held one year or less. Taxed at your ordinary income tax rate.
- **Long-term:** held more than one year. Taxed at lower long-term capital gains rates (0, 15 or 20 percent for most people, depending on income).

Capital losses can offset capital gains. If losses exceed gains, a limited amount can offset ordinary income each year, and the rest carries forward. The details have limits, so check the current IRS rules.

## Cost basis and record keeping

**Cost basis** is what you paid for an asset, including fees. Your gain or loss is the sale amount minus the cost basis. Without good records, you cannot prove your basis, and you may end up paying tax on money you never made.

Keep a record of, for every transaction:

- The date and time.
- The asset and amount.
- The dollar value at the time.
- Fees paid.
- Which wallet or account it happened in.
- What it was (purchase, sale, swap, reward, transfer between your own wallets).

Download exchange statements each year. Exchanges close, merge and change their export tools, and you may need the history years later.

Pilots keep a logbook entry for every flight, not a rough tally at the end of the year. Crypto records work best the same way.

### Wallet-by-wallet tracking from 2025

Starting January 1, 2025, the IRS requires cost basis to be tracked **per wallet or account**, rather than pooled across everything you own. When you sell ETH from one exchange account, the basis has to come from ETH held in that same account.

The IRS issued guidance (Revenue Procedure 2024-28) on how to allocate your existing basis across wallets as of that date. If you held crypto in several places before 2025 and have not dealt with this, it is worth reading the IRS guidance or asking a professional.

## Forms you will see

- **Form 8949** lists each sale or disposal: dates, proceeds, cost basis and gain or loss.
- **Schedule D** summarizes the totals from Form 8949 and carries them to your Form 1040.
- **Crypto income** such as staking or mining rewards is generally reported as other income on Schedule 1. If you mine or stake as a business, it may go on Schedule C instead and be subject to self-employment tax.

### Form 1099-DA

Form 1099-DA is a new information return that crypto brokers, such as US exchanges, send to you and to the IRS.

As we understand the rules at the time of writing:

- Brokers report **gross proceeds** for sales and exchanges starting with transactions in calendar year **2025**. Those forms were issued in early 2026.
- Brokers also report **cost basis** starting with transactions in **2026**, for "covered" assets. Broadly, covered assets are those acquired in that account on or after January 1, 2026. Assets bought earlier, or transferred in from elsewhere, may show proceeds without basis.

A 1099-DA does not replace your own records. If basis is missing or wrong, you still need to report the correct figure on Form 8949. A separate rule that would have applied similar reporting to some decentralized platforms was overturned by Congress in 2025.

These rules have shifted during rollout, with transition relief along the way. Check IRS.gov for the current requirements before you rely on any of this.

## Tax software and when to hire a CPA

Crypto tax software can save many hours. Typical tools, such as Koinly, CoinTracker and ZenLedger, can:

- Import your history from exchanges by file or API connection.
- Read on-chain activity from wallet addresses.
- Match transfers between your own wallets so they are not counted as sales.
- Calculate gains, losses and income, and produce a completed Form 8949 or a file your tax software can import.

(Disclosure: people connected to this site have invested in ZenLedger. See [how we earn](/how-we-earn).)

Software is only as good as the data it receives. Review the results. Look for missing cost basis, transfers flagged as sales, and tokens with no price.

Consider a CPA or enrolled agent with crypto experience if:

- You used DeFi, liquidity pools, lending or bridges heavily.
- You have large gains or losses.
- Your records have gaps from earlier years.
- You run crypto activity as a business.
- You received an IRS letter about crypto.

## Deadlines and staying organized

- **April 15** is the usual deadline to file and pay federal income tax for the prior year. When it falls on a weekend or holiday, it moves to the next business day.
- **An extension** (Form 4868) gives you until mid-October to file, but not to pay. Estimated tax is still due by April.
- **Estimated taxes.** If you have large crypto gains or income during the year, you may need to make quarterly estimated payments to avoid penalties.
- **State taxes** usually apply as well, with their own rules and deadlines.

A simple routine helps: export your exchange and wallet history each January, run it through your software or hand it to your preparer, and keep copies with your return.

Finally, a word of caution. Scammers pose as the IRS and as "crypto tax recovery" services. The IRS does not demand payment in crypto or by gift card, and does not first contact you by text or social media. See [how to avoid scams](/guides/avoid-scams).

This guide is not tax advice. For official guidance, start at the [IRS digital assets page](https://www.irs.gov/filing/digital-assets).
