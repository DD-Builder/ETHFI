---
title: "Sending ETH safely: your first transaction"
summary: "How to send ETH carefully: checking addresses, making a test send, choosing the right network, reading the confirmation screen and tracking the result."
order: 11
reviewed: 2026-12-10
affiliate: true
partners: [ledger, trezor]
---

Sending ETH takes a few seconds. Getting it wrong can be permanent. There is no bank to call and no button that reverses a confirmed transaction, so a few careful checks before you press send are worth far more than any fix afterwards.

This guide walks through a first transaction step by step: checking the address, making a test send, picking the right network, reading the confirmation screen, and understanding what happens next. It is general education, not financial advice.

## Before you start

You need three things:

1. **A wallet with some ETH in it.** This might be a wallet app, a browser extension or a hardware wallet. If you have not set one up yet, read [Start here](/guides/start-here) and [how to protect your recovery phrase](/guides/recovery-phrase).
2. **A little extra ETH for the fee.** Every transaction pays a network fee in ETH. If you send your entire balance, the wallet will usually reduce the amount to leave room for the fee. See [Ethereum gas fees, explained](/guides/gas-fees-explained).
3. **The recipient's address, from a source you trust.** Ideally copied from the recipient's own wallet or account page, not from an old message or your transaction history.

## Check the address properly

An Ethereum address is 42 characters long and starts with `0x`, for example `0x52908400098527886E0F7030069857D2E4169EE7`. Nobody can memorise that, and scammers know it.

### Address poisoning

In an **address poisoning** attack, a scammer creates an address that starts and ends with the same characters as one you use. They then send a tiny or zero-value transaction to your wallet from that look-alike address, so it appears in your history. Later, you copy what looks like the right address from your history and send funds to the scammer instead.

This works because most people check only the first and last few characters. To protect yourself:

- **Check the beginning, the end and part of the middle.** Matching six characters at each end is not enough on its own. Compare a stretch from the middle too.
- **Do not copy addresses from your transaction history.** Copy from the source: the recipient's wallet, the exchange's deposit page, or your own saved address book.
- **Use your wallet's address book** for addresses you send to often. Label them clearly.
- **Watch for clipboard malware.** Some malicious software swaps the address you copied for a different one when you paste. After pasting, compare what appears against the original.

Read more in [how to avoid scams](/guides/avoid-scams).

### ENS names

The **Ethereum Name Service (ENS)** lets people register readable names ending in `.eth` that point to an address, such as `alice.eth`. Many wallets let you type the name instead of the full address.

ENS names reduce copying errors, but they are not foolproof:

- Look-alike names exist, using swapped letters or characters from other alphabets.
- A name can be pointed to a new address by its owner, or can expire and be registered by someone else.
- Your wallet should show the address the name resolves to. Check that it matches what you expect, especially for a large amount.

## Make a test send first

For any new address, or any amount you would hate to lose, send a small test amount first.

1. Send a small amount, enough that a fee does not make it pointless but little enough that losing it would not hurt.
2. Ask the recipient to confirm it arrived, or check it yourself on a block explorer.
3. Only then send the rest, to the same address, copied the same way.

The test costs one extra fee. It is cheap insurance against the most common mistakes: a wrong address, the wrong network, or an exchange deposit that needs an extra memo or that does not support the network you chose.

## Choose the right network

Ethereum is no longer one network. Your ETH might be on mainnet, or on a layer 2 such as Arbitrum, Optimism or Base. On most of these, **your address looks exactly the same**, which is convenient and also the source of a common mistake.

Sending on the wrong network means the funds arrive on a chain the recipient is not watching. What happens next depends on who controls the receiving address:

| Recipient | If you send on the wrong network |
|---|---|
| A personal wallet the recipient controls | Usually recoverable. They can switch their wallet to that network and the funds are there. |
| An exchange deposit address | Often difficult. Recovery, if offered, depends on the exchange's policy and may take time or carry a fee. Sometimes it is not possible. |
| A smart contract address | May be impossible to recover if the contract does not exist on that network. |

Before sending:

- **Check which network your wallet has selected.** It is usually shown at the top of the screen.
- **Ask the recipient which network they expect.** Exchanges list supported networks on their deposit page.
- **Match both sides.** The network you send on must be one the recipient's address is set up to receive on.

For how layer 2s work and how to move funds between networks, see [Layer 2 networks, explained](/guides/layer-2s-explained).

## Read the confirmation screen

When you press send, your wallet shows a confirmation screen. This is your last chance to catch a mistake. Read every line.

1. **Recipient address.** Compare it again against the source, including the middle characters.
2. **Amount.** Check the number of ETH, not only the dollar figure, and watch for misplaced decimal points.
3. **Network.** Make sure it matches what the recipient expects.
4. **Fee.** Check the estimated fee and the maximum fee. If the fee looks unusually high, the network may be busy; see [the gas page](/gas).
5. **Type of action.** A plain ETH send should look like a transfer. If the screen mentions an approval, a permit or a contract interaction you did not expect, stop and reject it. See [Token approvals: what you sign, and how to revoke them](/guides/token-approvals).

If you use a hardware wallet, check the address and amount on the device's own screen, not only on your computer. Malware can change what your computer displays, but not what the device shows. For larger amounts, a hardware wallet is worth considering for exactly this reason; see [how to set up a hardware wallet](/guides/hardware-wallet) and the [wallet comparison](/wallets).

Pilots read the checklist aloud even on their thousandth flight. A few seconds on the confirmation screen is the equivalent.

## What "pending" means

After you confirm, your wallet broadcasts the transaction to the network. Until a validator includes it in a block, it shows as **pending**.

On Ethereum mainnet, a new block is produced about every 12 seconds, so a transaction with a normal fee usually confirms within a minute or so. On layer 2 networks it is often faster. A transaction can stay pending longer if the fee you set is below what the network currently requires.

While it is pending:

- **Do not send the same payment again** as a new transaction. If both confirm, you pay twice.
- **Use your wallet's speed up or cancel option** if you need to. Both replace the pending transaction with a new one that pays a higher fee. Cancelling only works if the original has not been included yet.

## Nonces in plain words

Every transaction from your address carries a **nonce**: a counter that starts at zero and goes up by one with each transaction you send. The network processes your transactions strictly in nonce order.

This explains a few things that otherwise seem odd:

- If one transaction is stuck pending, later ones from the same address wait behind it.
- "Speed up" and "cancel" work by sending a new transaction with the **same nonce** and a higher fee. Only one transaction with a given nonce can ever confirm.
- Your wallet manages nonces automatically. You rarely need to touch them.

## Check it on a block explorer

A **block explorer** is a public website that shows every transaction on a network. Etherscan (etherscan.io) is widely used for Ethereum mainnet, and most layer 2s have their own explorers.

Your wallet usually offers a link to the transaction. On the explorer, look at:

- **Status:** success, failed or pending.
- **From and To:** the addresses involved.
- **Value:** the amount of ETH sent.
- **Transaction fee:** what you actually paid.

The transaction hash, a long string starting with `0x`, is a receipt you can share with the recipient or with support if something goes wrong. Make sure you are on the explorer for the network you used.

## What you cannot undo

Once a transaction is confirmed, it is final. No one can reverse it: not your wallet provider, not an exchange, not the Ethereum developers.

- **Wrong address:** if the address belongs to someone else, only they can send it back.
- **Wrong network:** recovery depends on who controls the receiving address, as described above.
- **Scams:** anyone who contacts you offering to recover lost funds for a fee is very likely running another scam.

That is why the checks above matter: they catch most mistakes before they happen.

For terms used here, see [the glossary](/glossary).
