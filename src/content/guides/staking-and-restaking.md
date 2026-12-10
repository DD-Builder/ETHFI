---
title: "Staking and restaking, explained"
summary: "How Ethereum staking and restaking work, the main ways to take part, the risks in plain terms, and how to read a yield number honestly."
order: 12
reviewed: 2026-12-09
affiliate: false
partners: []
nextSteps: [tax, protect]
next: crypto-taxes-us
---

Staking is how Ethereum stays secure. People lock up ETH, run (or pay someone to run) software that checks and adds new blocks, and earn rewards for doing it honestly. Restaking is a newer idea that reuses that same staked ETH to secure other services in exchange for extra rewards, and extra risk.

This guide covers both, the main ways to take part, and how to read a yield number. It is general education, not financial advice. For current rates, see [the live yields page](/yields).

For a quick token-by-token comparison (stETH, rETH, cbETH, weETH and others), see [staking tokens, explained](/staking-tokens).

## What staking actually is

Since 2022, Ethereum has used a system called proof of stake. Instead of miners burning electricity, the network relies on **validators**: computers that propose new blocks and vote on whether other blocks are valid.

To activate a validator, you deposit **32 ETH** into Ethereum's staking contract. That deposit acts as a bond. If the validator does its job, it earns rewards. If it goes offline, it loses a little. If it breaks the rules in a serious way, such as signing two conflicting blocks, part of the deposit can be destroyed. That penalty is called **slashing**.

Staking rewards come from two places:

- **Issuance.** The protocol creates new ETH and pays it to validators for proposing blocks and voting. The rate falls as more ETH is staked across the network.
- **Fees.** When a validator proposes a block, it collects the priority fees (tips) users pay, plus extra value from how transactions are ordered, often called MEV.

Together these usually add up to a low single-digit annual percentage. The exact figure moves with network activity and with how much ETH is staked overall, so treat any number you see as a snapshot.

## Ways to stake

You do not need 32 ETH or your own server to take part. There are three broad approaches.

| Approach | What you need | Who holds the keys | Main trade-off |
|---|---|---|---|
| Solo staking | 32 ETH, a computer that stays online, some technical skill | You | Most control, most responsibility |
| Pooled or liquid staking | Any amount of ETH | A protocol's smart contracts and its node operators | Easy and flexible, adds smart-contract risk |
| Exchange staking | An exchange account | The exchange | Simplest, but you trust a company with custody |

### Solo staking

You run your own validator at home or on hardware you control. You keep the full rewards and do not depend on anyone else. In exchange, you are responsible for uptime, software updates and key security. Mistakes here can cost real money.

### Pooled and liquid staking

A staking protocol collects ETH from many people, spreads it across validators run by node operators, and gives you a **liquid staking token** in return. Common examples include **stETH** (Lido), **rETH** (Rocket Pool) and **cbETH** (Coinbase). The token represents your share of the staked ETH plus rewards, and you can hold it, move it or sell it while the underlying ETH stays staked.

### Exchange staking

Many exchanges offer a "stake" button. It is convenient, but the exchange holds your ETH, takes a cut of rewards, and sets its own rules on when you can withdraw. Availability varies by country and has changed with regulation, so check what is offered where you live.

## How liquid staking tokens work

Liquid staking tokens pass rewards to you in one of two ways. It helps to know which kind you hold.

- **Rebasing tokens** increase the number of tokens in your wallet over time. stETH works this way: your balance grows a little each day while each token aims to track one ETH.
- **Value-accruing tokens** keep your token count the same, but each token becomes redeemable for more ETH over time. rETH and cbETH work this way, as does wstETH, a wrapped version of stETH.

Neither is better in general. Value-accruing tokens tend to work more smoothly with other apps, and the difference can matter for record keeping and taxes.

One point people miss: a liquid staking token is a claim on staked ETH, not ETH itself. On the open market it can trade slightly above or, more often, below the value of the ETH behind it.

## What restaking is

Restaking takes ETH that is already staked, or a liquid staking token, and commits it a second time to help secure other services. **EigenLayer** introduced this model, and several similar protocols have followed. The services being secured might be data networks, bridges, oracles or other systems that want the backing of a large pool of staked ETH without building their own.

In return, restakers can earn additional rewards from those services. The cost is that the same ETH now faces additional rules, and in many setups it can be slashed if an operator misbehaves on one of those extra services.

As with liquid staking, there are **liquid restaking tokens** that wrap the whole process into one token. Examples include **weETH** (ether.fi), **ezETH** (Renzo) and **rsETH** (Kelp). Each one sits on top of a staking layer, a restaking layer and the issuer's own contracts and operator choices.

This site is independent and has no relationship with any of these providers. They are named only as common examples.

## The risks in plain terms

Base-layer staking is lower-risk than much of crypto, but each layer you add brings its own risks.

- **Smart-contract bugs.** Liquid staking and restaking rely on code. A bug or exploit can lose funds, and audits reduce this risk but do not remove it.
- **Slashing.** Validators that break protocol rules lose part of their stake. In pooled products, that loss is shared by holders. Restaking adds more ways to be slashed.
- **Trading below ETH (depeg).** If many holders rush to sell a staking or restaking token at once, its market price can fall below the ETH it represents. This has happened to more than one token during stressful periods. If you need to sell at that moment, you take the loss.
- **Withdrawal queues and delays.** Unstaking is not instant. Ethereum processes exits through a queue, and protocols can add their own waiting periods. When many people exit together, waits can stretch to days or weeks.
- **Concentration.** If a few providers control a large share of staked ETH, a problem at one of them can affect many users and, in theory, the network.
- **Extra layers in restaking.** Restaking stacks risks: the staking protocol, the restaking protocol, the operators, the services being secured, and the liquid restaking token's own contracts.
- **Points are not yield.** Many restaking products advertise "points" or incentive programs. Points are promises of possible future rewards, often tokens of uncertain value. They can be changed, diluted or never paid. Do not count them as income.

Before using any staking product, read [how to avoid scams](/guides/avoid-scams). Fake staking sites and "official" support accounts are common. If you hold liquid staking tokens for the long term, consider keeping them on a [hardware wallet](/guides/hardware-wallet).

## How to read an APY honestly

A staking APY is an estimate based on recent conditions. It is variable and not promised. A few habits will keep you clear-headed.

1. **Start from the base rate.** Know roughly what plain Ethereum staking pays right now. That is your reference point. [The yields page](/yields) shows live figures.
2. **Ask where the extra comes from.** If a product pays well above the base rate, something is producing that extra: restaking rewards, token incentives, leverage or lending. Each source carries its own risk.
3. **Assume higher usually means more risk.** It is not always true, but it is the right default.
4. **Check what the number includes.** Some figures include points, temporary incentives or token rewards valued at today's price. Strip those out and see what remains.
5. **Look at fees.** Providers take a share of rewards. Make sure the quoted rate is after fees.
6. **Remember the ETH price.** Rewards are paid in ETH. A 3 percent yield does not protect you from a fall in the price of ETH itself.

Pilots learn to trust the instruments over the feeling in their gut. With yields, the instrument is the base staking rate, and anything far above it deserves a second look.

## A note on taxes

In the US, staking rewards are generally treated as income when you gain control of them, and selling or swapping staking tokens can create capital gains or losses. Rebasing and value-accruing tokens can also be handled differently in practice. Rules vary by country and change over time.

This is not tax advice. For the US basics, read [Crypto taxes in the US](/guides/crypto-taxes-us), and consider speaking with a tax professional if your situation is complicated.
