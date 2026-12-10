---
title: "Layer 2 networks, explained"
summary: "How Ethereum layer 2 rollups work, why they are cheaper, what bridging involves, and how to judge a network's maturity before you use it."
order: 11
reviewed: 2026-12-10
affiliate: false
partners: []
nextSteps: [buy, protect]
---

Ethereum's main network, often called **mainnet** or **layer 1**, has limited space. When it is busy, fees rise. Layer 2 networks are separate chains built on top of Ethereum that handle transactions more cheaply and then report back to mainnet.

This guide explains how they work, why they cost less, what changes when you move funds onto one, and how to judge how mature a network is. It is general education, not financial advice. Networks are named below only as common examples, not as recommendations.

## What a layer 2 is

A layer 2 (L2) runs its own blocks and processes its own transactions. Instead of every Ethereum validator checking every one of those transactions, the L2 bundles many of them together and posts a compressed summary to Ethereum.

Because thousands of transactions share the cost of one posting to mainnet, each user pays much less. And because the record ends up on Ethereum, the L2 can borrow some of Ethereum's security, rather than relying entirely on its own.

Most of today's widely used L2s are **rollups**. The name comes from rolling many transactions up into one batch.

Well-known examples include Arbitrum, Optimism, Base, zkSync and Starknet. They differ in design, maturity and the trade-offs they make, which the rest of this guide covers.

## Optimistic vs zero-knowledge rollups

Rollups need a way to prove to Ethereum that the batches they post are correct. There are two main approaches.

| | Optimistic rollups | Zero-knowledge (ZK) rollups |
|---|---|---|
| How correctness is shown | Batches are assumed valid unless someone challenges them | Each batch comes with a mathematical proof that it is valid |
| Withdrawals to Ethereum via the native bridge | About 7 days, to allow time for challenges | Typically faster, once a proof is posted and verified |
| Examples | Arbitrum, Optimism, Base | zkSync, Starknet |

### Optimistic rollups

An optimistic rollup posts its batches and assumes they are correct. Anyone watching can submit a **fraud proof** during a challenge window if they spot an invalid batch. If the challenge succeeds, the bad batch is reverted.

The challenge window is the reason withdrawals through the official bridge take about seven days. Ethereum has to give watchers time to object before treating the result as final.

### Zero-knowledge rollups

A ZK rollup generates a **validity proof**, a piece of cryptography that shows the batch is correct without Ethereum having to re-run every transaction. Once Ethereum verifies the proof, the batch is final. Withdrawals do not need a week-long challenge window, though they can still take hours depending on how often proofs are posted.

ZK proofs are harder to build, and ZK rollups have generally taken longer to mature. Neither approach is better in every way.

## Why L2s got much cheaper: blobs

In March 2024, Ethereum's Dencun upgrade introduced **EIP-4844**, often called proto-danksharding. It added a new kind of data space called **blobs**.

In plain terms, before Dencun, rollups stored their batch data in the same space as ordinary transactions and competed with everyone else for it. Blobs gave rollups their own lane: a separate, cheaper type of storage with its own fee market. Blob data is kept by the network for a limited period, roughly a few weeks, which is long enough for anyone to check it, and is then deleted. Because it is not stored forever, it can be priced much lower.

After Dencun, fees on many rollups fell sharply. Blob space can still get busy, and L2 fees can rise when it does, but they are usually far below mainnet fees. [The gas page](/gas) shows what common actions cost on mainnet right now, and [Ethereum gas fees, explained](/guides/gas-fees-explained) covers how those fees work.

## Bridging: moving funds onto and off an L2

To use an L2, you need funds on it. There are three common routes.

1. **The native (canonical) bridge.** Run by the L2 itself. You deposit ETH on mainnet and receive it on the L2. Deposits usually take minutes. Withdrawals back to mainnet follow the rollup's rules, which on optimistic rollups means about seven days.
2. **Third-party bridges.** Independent services that move funds between chains quickly, often by holding liquidity on both sides. They are faster for withdrawals but add a separate set of contracts and operators you must trust.
3. **Exchanges.** Many exchanges let you withdraw directly to an L2. This skips bridging entirely but relies on the exchange supporting that network.

### The risks of bridging

Bridges hold large amounts of value, which makes them attractive targets. Some of the largest losses in crypto history have come from bridge exploits.

- **Smart-contract risk.** A bug in a bridge's code can lose deposited funds.
- **Operator risk.** Some bridges depend on a small group of signers. If their keys are compromised, funds can be stolen.
- **Fake bridges.** Scam sites copy real bridge interfaces. Type addresses yourself or use bookmarks, and read [how to avoid scams](/guides/avoid-scams).
- **Wrong network.** Sending funds to an exchange or address on a network it does not support can make them hard or impossible to recover. See [your first transaction](/guides/first-transaction).

Start with a small test amount the first time you use any bridge.

## Sequencers and centralisation

Every rollup has a **sequencer**: the component that receives transactions, puts them in order and produces L2 blocks. On most rollups today, the sequencer is run by a single operator, usually the team or company behind the network.

This brings some trade-offs:

- **Censorship.** A single sequencer could, in principle, refuse to include your transactions.
- **Downtime.** If the sequencer goes offline, the network can stall until it comes back.
- **Ordering.** The sequencer decides transaction order, which matters for trading.

Many rollups offer a fallback that lets users submit transactions directly through Ethereum if the sequencer ignores them, sometimes called a forced inclusion or escape hatch. How well that fallback works, and how long it takes, differs between networks.

Upgradeability is another factor. Many rollups can change their contracts through a multisig or a security council. That allows bugs to be fixed quickly, but it also means a group of key holders could, in theory, change the rules. Some networks add a delay before upgrades take effect, which gives users time to withdraw if they disagree.

## How to check a network's maturity

Not all L2s offer the same protections. Before moving meaningful funds onto one, it helps to look at an independent assessment.

**L2BEAT** (l2beat.com) is a widely used independent resource that tracks rollups and similar networks. It groups them into **stages**:

| Stage | What it broadly means |
|---|---|
| Stage 0 | Heavily reliant on the operators; training wheels fully on |
| Stage 1 | Working proof system, with limited ability for a security council to override it |
| Stage 2 | Mostly governed by code, with any override tightly constrained |

L2BEAT also shows each network's risks in plain categories, such as whether users can exit if the operator misbehaves and how quickly contracts can be upgraded. Stages and ratings change as networks develop, so check the current listing rather than relying on what was true last year.

Questions worth asking about any L2:

1. Does it have a working fraud or validity proof system, or is it still relying on the operator?
2. Can I withdraw to Ethereum on my own if the sequencer stops or censors me?
3. Who can upgrade the contracts, and is there a delay before changes take effect?
4. How long has it been running, and has it had serious incidents?
5. Do the apps I want to use actually run there?

A pilot checks the aircraft's maintenance log before departure, not after takeoff. Checking a network's track record works the same way.

## Practical tips

- **Keep the same address.** On most Ethereum-compatible L2s, your wallet address is the same as on mainnet. That is convenient, but it also makes it easy to forget which network your funds are on.
- **Check the network in your wallet.** Before confirming anything, look at which network is selected.
- **Keep some ETH for fees.** Most L2s charge fees in ETH. Without a little ETH on that network, you cannot move tokens there.
- **Watch for look-alike tokens.** Token addresses differ between networks. Use the token list the L2's official site or a trusted app provides.
- **Plan withdrawals.** If you might need funds back on mainnet quickly, factor in the withdrawal delay before you bridge.

For more terms, see [the glossary](/glossary).
