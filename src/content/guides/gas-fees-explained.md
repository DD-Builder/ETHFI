---
title: "Ethereum gas fees, explained"
summary: "What gas is, how Ethereum sets fees, why they spike, and practical ways to pay less without getting stuck or wasting money."
order: 10
reviewed: 2026-12-10
affiliate: false
partners: []
nextSteps: [protect, buy]
---

Every action on Ethereum costs a fee, paid in ETH. Sending ETH, swapping a token, approving an app or minting an NFT all need the network to do some work, and gas is how that work is measured and paid for.

This guide explains what gas is, how the fee is calculated, why it sometimes jumps, and how to pay less. It is general education, not financial advice. For live readings, see [the gas page](/gas), which shows current fees and what common actions cost right now.

## What gas actually is

Think of Ethereum as one shared computer that thousands of people use at once. Each operation it performs, such as adding two numbers, storing a value or moving a token, has a fixed cost in units called **gas**.

A plain ETH transfer from one address to another always uses **21,000 gas**. Interacting with a smart contract uses more, because the contract runs more operations. A token swap might use several times as much as a simple transfer, and a complex transaction can use far more.

Gas units measure work. The price you pay for each unit is a separate number, and that is the part that changes.

**Your fee = gas used × price per unit of gas.**

So two things decide what you pay: how much work your transaction needs, and how busy the network is when you send it.

## Gwei: the unit fees are quoted in

Gas prices are tiny fractions of an ETH, so they are quoted in **gwei**. One gwei is one billionth of an ETH (0.000000001 ETH).

| Unit | Value in ETH | Where you see it |
|---|---|---|
| ETH | 1 | Balances, transfers |
| gwei | 0.000000001 | Gas prices |
| wei | 0.000000000000000001 | The smallest unit, mostly in developer tools |

If the gas price is 10 gwei and a transfer uses 21,000 gas, the fee is 210,000 gwei, or 0.00021 ETH. Your wallet does this sum for you and usually shows the result in dollars as well.

## Base fee and priority fee (EIP-1559)

In August 2021, an upgrade called **EIP-1559** changed how fees work. Before it, users bid against each other in a blind auction and often overpaid. Now the fee has two parts.

- **Base fee.** Set by the protocol, not by you. Every block has a target size. If the previous block was more than half full, the base fee rises. If it was less busy, the base fee falls. It can change by up to 12.5 percent from one block to the next, so it moves smoothly rather than jumping wildly within seconds. The base fee is **burned**, meaning it is removed from circulation rather than paid to anyone.
- **Priority fee (tip).** A small extra amount you add to encourage the validator who builds the block to include your transaction. This part goes to the validator.

Your wallet also sets a **max fee**: the most you are willing to pay per unit of gas. If the base fee turns out lower than your max, you pay only the base fee plus your tip, and the difference is never charged. This is why the "max" figure on a confirmation screen is often higher than what you end up paying.

Most wallets offer simple presets such as low, medium and high, or slow, normal and fast. These adjust the tip and the max fee for you. For everyday use, the default is usually fine.

## Gas limit vs gas used

Two numbers here are easy to mix up.

- **Gas limit** is the maximum amount of gas you allow your transaction to use. Your wallet estimates it before you send.
- **Gas used** is the amount the transaction actually consumed.

You pay for gas used, not the limit. Unused gas is not charged. The limit is a ceiling: if something goes wrong and a contract tries to do far more work than expected, the transaction stops at the limit instead of draining your balance.

There is a catch. If the limit is set too low, the transaction runs out of gas partway through and fails. You still pay for the gas it used before failing. This is rare when you let your wallet estimate the limit, and it is one reason not to lower the gas limit by hand unless you know exactly why.

## Failed transactions still cost gas

This surprises many people. If a transaction fails, the fee is not refunded. Validators did the work of processing it, even though the result was undone.

Common reasons a transaction fails:

1. **Out of gas.** The gas limit was too low for the work needed.
2. **Price moved.** On a swap, the price changed beyond the slippage you allowed, so the app refused to complete it.
3. **Conditions changed.** An NFT mint sold out, a deadline passed, or a balance was no longer there by the time the transaction ran.
4. **The contract rejected it.** You tried something the contract does not allow, such as transferring more tokens than you hold.

Your wallet may warn you that a transaction is likely to fail before you send it. Take that warning seriously. Reject it, find out why, and try again once the issue is fixed.

## Why fees spike

Ethereum blocks have limited space. When more people want to transact than fits, the base fee climbs block after block until demand eases. Fees tend to rise when:

- A popular token launch, NFT mint or airdrop claim draws a rush of users at once.
- Markets move sharply and many people trade or repay loans at the same time.
- Automated bots compete for the same opportunities.

Fees also follow daily and weekly rhythms. Activity tends to be lower at quieter times, often weekends and the hours when both US and European users are less active, though patterns change and are never certain. [The weekly network weather report](/weather) summarises recent conditions, including when the network was calm and when it was busy.

Air traffic control holds planes on the ground when the skies are crowded. Waiting for a quieter window on Ethereum is the same idea, and it costs nothing.

## How to pay less

There is no trick that makes fees disappear, but a few habits make a real difference.

### Pick your moment

If a transaction is not urgent, check [the gas page](/gas) and wait for a quieter period. The difference between a busy hour and a calm one can be large.

### Use a layer 2

Layer 2 networks process transactions away from Ethereum's main chain and then post the results back to it. Fees on them are usually a small fraction of mainnet fees. If you make frequent or small transactions, a layer 2 is often the most effective way to cut costs. Read [Layer 2 networks, explained](/guides/layer-2s-explained) for how they work and the trade-offs involved, including bridging risk.

### Batch and plan

Each transaction pays its own fee. Fewer, larger transactions are usually cheaper than many small ones. Moving funds once and leaving them where you will use them avoids paying twice.

### Do not overpay for speed

The "fast" setting raises your tip. Most of the time a normal tip gets you into one of the next few blocks. Pay for speed only when timing truly matters.

### Avoid unnecessary approvals

Each token approval is a transaction with its own fee. Approve only what you need. See [Token approvals: what you sign, and how to revoke them](/guides/token-approvals) for why this also matters for security.

## What to do with a stuck transaction

If you set a low fee and the base fee rises, your transaction may sit as "pending" for a while. It is not lost. You have three options:

1. **Wait.** If the base fee falls back below your max, it will usually go through.
2. **Speed it up.** Many wallets offer a "speed up" button that resends the same transaction with a higher fee.
3. **Cancel it.** Some wallets let you replace it with an empty transaction to yourself, also with a higher fee. This costs a fee, and it only works if the original has not already been included.

Avoid sending the same payment again as a new transaction while the first is pending. If both go through, you pay twice. [The first-transaction guide](/guides/first-transaction) explains pending transactions and nonces in more detail.

## Quick reference

| Term | Plain meaning |
|---|---|
| Gas | Units of work a transaction needs |
| Gwei | One billionth of an ETH, used to quote gas prices |
| Base fee | Protocol-set price per unit of gas, burned |
| Priority fee | Optional tip to the validator |
| Max fee | The most you will pay per unit of gas |
| Gas limit | The most gas your transaction may use |
| Gas used | What it actually used, and what you pay for |

For more terms, see [the glossary](/glossary). If you are new to Ethereum in general, start with [Start here](/guides/start-here).
