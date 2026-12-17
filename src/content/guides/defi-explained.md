---
title: "DeFi, plainly: what it is and how to check before you use it"
summary: "What decentralized finance on Ethereum actually is, the main kinds of apps, what lending and borrowing pay right now, the ways people lose money, a ten-point check before you connect your wallet, and how US taxes treat it."
order: 9
reviewed: 2026-12-17
affiliate: true
partners: [ledger, trezor]
nextSteps: [tax, protect]
---

**DeFi**, short for decentralized finance, means financial apps that run as code on a blockchain instead of inside a company. On Ethereum, that code is called a **smart contract**. You connect your own wallet, sign a transaction, and the contract does what it was written to do: swap one token for another, lend your tokens to borrowers, or hold them as collateral.

The name of this site is a play on the word. This guide explains what DeFi is, where the risks are, and what to check before you use any of it. It is general education, not financial advice. We don't recommend any DeFi app, and we earn nothing from any of the apps named here.

## How DeFi differs from an exchange

On an exchange such as a brokerage app, the company holds your coins, runs the order book and can reverse mistakes, freeze accounts or help you recover a password. It is regulated, and it is also a company you have to trust.

In DeFi:

- **You hold the keys.** The app never has your coins until you send them to its contract. Nobody can reset your password, because there isn't one.
- **The rules are code.** A contract treats every wallet the same. It can't be talked out of a mistake, and a transaction you sign can't be cancelled once it's confirmed.
- **Anyone can build, and anyone can copy.** That is why there are thousands of apps, and why many of them are clones, abandoned, or traps.
- **There's no customer support** in the usual sense, and no deposit insurance.

That is the trade: more control and fewer gatekeepers, in exchange for carrying the whole responsibility yourself.

## The main kinds of DeFi app

- **Swaps (decentralized exchanges).** Trade one token for another directly from your wallet. Prices come from pools of tokens that other people have deposited, not from an order book. Uniswap is the best-known example.
- **Lending and borrowing.** Deposit tokens to earn interest from borrowers, or deposit collateral and borrow against it. If your collateral falls in value, the contract sells it automatically (a **liquidation**). Aave is the best-known example. Live rates are on [DeFi lend and borrow rates](/rates).
- **Stablecoins.** Tokens designed to stay at one US dollar. Some are backed by cash and short-term bonds held by a company (USDC, for example); others are backed by crypto locked in contracts. Both kinds have broken their peg before.
- **Liquid staking and restaking.** Stake ETH and receive a token that earns rewards and can be used elsewhere. Covered in [Staking and restaking, explained](/guides/staking-and-restaking) and [staking tokens](/staking-tokens).
- **Bridges.** Move tokens between Ethereum and other networks. Bridges have been among the largest hacks in crypto history.

Naming an app here is not a recommendation. Age and size are a signal, not a guarantee.

## Lending and borrowing, step by step

Lending is the largest part of DeFi on Ethereum. Aave alone holds close to $20 billion in deposits on Ethereum. Here is how it works.

**Lending.** You deposit a token, say USDC, into a lending pool. You get a receipt token back that grows as borrowers pay interest. You can withdraw any time, as long as the pool has enough that isn't lent out.

**Borrowing.** You deposit something as collateral, usually ETH, then borrow against it, usually a stablecoin. You can only borrow part of what your collateral is worth: the **maximum loan-to-value**, often around 80% for ETH. People borrow to get dollars without selling their ETH, which would be a taxable sale in the US, or to buy more ETH, which is leverage.

**Rates.** Nobody sets the rate by hand. A formula raises both the lending and the borrowing rate as more of the pool is borrowed, and raises them steeply once a pool is nearly all lent out. Borrowers always pay more than lenders earn: not every deposit is lent out, and the app keeps a small cut.

**Liquidation.** Say you deposit 5 ETH at $3,000 (worth $15,000) and borrow $6,000. Your loan-to-value is 40%. If the app's limit is 80%, you hit it if ETH falls to $1,500, a 50% drop. Past that point, part of your ETH is sold to repay the loan, and you pay a penalty, often 5% or more of what's sold. The [borrowing check on the rates page](/rates#bc-h) works this out for any amount.

## What DeFi pays right now

On December 17, 2026, the largest lending apps on Ethereum (Aave, Spark and Compound) paid and charged roughly this, from interest alone:

| | Lend (earn) | Borrow (pay) |
|---|---|---|
| Stablecoins (USDC, USDT, DAI, USDS) | about 2.1% to 4.2% a year | about 3.3% to 4.8% a year |
| ETH | about 1.4% to 1.5% a year | about 1.9% to 2.0% a year |
| Sky savings rate (sUSDS) | 3.8% a year | — |
| Staking ETH (Lido, for comparison) | about 2.3% a year | — |

These change constantly; the [live rates page](/rates) updates every hour from DefiLlama's public data. Three things stand out:

- **Stablecoin lending pays more than ETH lending**, because far more people want to borrow dollars than ETH.
- **Staking ETH pays more than lending it.** Most ETH in lending pools is there as collateral, not to earn.
- **Compare with what a bank savings account or short-term US Treasury bills pay today.** Those carry no smart-contract risk. If a DeFi rate is only a little higher, ask what the extra is paying you for.

Anything advertised far above these ranges is usually paid in reward tokens that can stop or fall in price, comes from a small or new pool, or uses borrowed money ("looping"). Each of those adds risk, which is where the extra comes from.

## How people lose money in DeFi

Most losses fall into a few patterns:

1. **Fake sites and drainers.** A copy of a real app's website, reached from an ad, a search result or a message, asks you to sign something that hands over your tokens. This is the most common loss by far. See [Spot and avoid crypto scams](/guides/avoid-scams).
2. **Approvals you forgot.** Using an app means approving it to move your tokens. Old, unlimited approvals stay live long after you stop using the app. See [Token approvals](/guides/token-approvals).
3. **Contract bugs and exploits.** Audited code has still been drained. Newer and more complex contracts carry more risk.
4. **Admin keys.** Many contracts can be upgraded or paused by a small group. That can protect users in an emergency, or it can be how a team takes the money.
5. **Liquidation.** Borrowing against volatile collateral can wipe out your position in a fast market, even if the price recovers an hour later.
6. **Depegs.** Stablecoins and staking tokens can trade below what they're meant to be worth, especially in a panic, just when you want to sell.
7. **Yields that are too good.** A high rate is paid by someone. If you can't explain where it comes from, the answer is often newer depositors or freshly printed tokens. Compare any offer with [the live rates](/rates) at the largest apps.

## A ten-point check before you connect your wallet

1. **Open the app from a bookmark** you saved from its official source, never from an ad, a search result or a direct message.
2. **Check how long it has run** and how much is deposited. Public dashboards such as DefiLlama show the history of most well-known apps.
3. **Look for audits, and read the summary.** An audit is a review, not a guarantee. Unresolved high-severity findings are a red flag.
4. **Find out who can change the contracts.** Is there a timelock? A multisig? Is it written down anywhere?
5. **Know where the yield comes from**: trading fees, borrowers' interest, staking rewards, or new tokens.
6. **Use a separate wallet.** Keep savings on a hardware wallet. Move only what you plan to use into a "hot" wallet that connects to apps.
7. **Read what you sign.** If the wallet shows an approval or a "permit" you didn't expect, stop.
8. **Start small.** Do one small transaction first and confirm the result before you commit more.
9. **Check the network and the fee.** The same app often runs on Ethereum and on [layer 2 networks](/guides/layer-2s-explained), where fees are far lower. Check the live [gas tracker](/gas) before a large transaction on Ethereum itself.
10. **Clean up afterwards.** Revoke approvals you no longer need, and keep a record of every transaction for taxes.

## DeFi and US taxes

The IRS treats crypto as property. In general:

- **Swapping one token for another is a taxable disposal**, just like selling. You owe tax on any gain since you acquired the token you gave up.
- **Interest, rewards and new tokens you receive** are generally income, valued when you receive them.
- **Some DeFi actions have no specific guidance yet**, such as depositing to a liquidity pool or wrapping a token. Treatments vary, so keep records and be consistent.

A rule that would have required some DeFi apps to send tax forms was overturned by Congress in 2025, so most DeFi activity still produces no Form 1099. You are responsible for your own records. Tax software can read your wallet addresses directly and build the history for you. See [Crypto taxes in the US: the basics](/guides/crypto-taxes-us) and check current IRS guidance or a tax professional before you file.

## Where to start, if you want to

- Learn the basics first: [what Ethereum actually is](/guides/start-here), [how gas works](/guides/gas-fees-explained) and [how approvals work](/guides/token-approvals).
- Put long-term savings on a hardware wallet, and use a separate wallet for apps.
- Try one well-established app with an amount you'd be fine losing, on a layer 2 where fees are low.
- Write down what you did and why. Next year's tax return will thank you.

DeFi can be useful, and it is also unforgiving. Going slowly costs very little.
