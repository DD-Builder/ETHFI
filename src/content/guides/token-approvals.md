---
title: "Token approvals: what you sign, and how to revoke them"
summary: "What token approvals and permit signatures actually allow, why drainers exploit them, and how to review and revoke old permissions in your wallet."
order: 10
reviewed: 2026-12-10
affiliate: true
partners: [ledger, trezor]
---

When you use an app on Ethereum to swap, lend or trade tokens, you usually have to give it permission to move those tokens first. That permission is called an **approval**. It is a normal part of using Ethereum, and it is also one of the most common ways people lose funds.

This guide explains what you are actually signing, why scammers target approvals, and how to review and revoke them. It is general education, not financial advice.

## What a token approval is

Most tokens on Ethereum follow a standard called **ERC-20**. Under that standard, a smart contract cannot simply take tokens from your wallet. You must first call a function named `approve`, which says, in effect: "This contract may move up to this many of my tokens."

Once that is done, the app can move tokens on your behalf, within the amount you approved, whenever its code calls for it. You do not need to sign again each time.

Here is how it usually looks in practice:

1. You open a swap app and choose to swap a token for ETH.
2. The app asks you to approve the token. Your wallet shows an approval request. This is a transaction and costs gas.
3. Once the approval is confirmed, you sign a second transaction for the swap itself.

Two features of approvals matter for security:

- **They persist.** An approval stays in place after you close the app, after you log out, and after months of not using it. It lasts until you revoke it or the approved amount is used up.
- **They apply to the token, not the moment.** If you approve a contract to spend a token and later receive more of that token, the approval can cover those new tokens as well, up to the approved amount.

NFTs have a similar mechanism called **setApprovalForAll**, which gives a contract permission over every NFT you hold in a given collection.

## Unlimited approvals

Many apps ask for an **unlimited** approval by default. Technically this is the maximum number the contract can represent, which in practice means "all of this token, forever."

Apps do this for convenience. With an unlimited approval, you do not have to approve again, or pay gas again, every time you use the app.

The trade-off is exposure. If that app's contract is later exploited, or if it was malicious from the start, an unlimited approval lets it take your whole balance of that token, including tokens you receive later.

| Approval type | Convenience | Exposure if the contract is compromised |
|---|---|---|
| Exact amount | Re-approve each time, pay gas each time | Limited to the amount approved and not yet used |
| Unlimited | Approve once | Your full balance of that token, now and later |

Many wallets let you edit the approval amount before confirming. Setting it to what you actually need limits the damage if something goes wrong.

## Permit and Permit2 signatures

Not every approval is an on-chain transaction. Some are **signatures**: messages you sign in your wallet that never touch the blockchain until someone else uses them.

- **Permit (EIP-2612).** Some tokens support a `permit` function. Instead of sending an approval transaction, you sign a message that grants the approval. Anyone holding that signature can submit it to the blockchain to activate the approval.
- **Permit2.** A widely used contract, originally from Uniswap, that many apps rely on. You give Permit2 a one-time approval for a token. After that, apps request permission by asking you to sign Permit2 messages, which can authorise them to move your tokens.

These signatures are useful. They save gas and reduce the number of steps. But they look different from a normal transaction:

- They cost **no gas** to sign, so nothing feels like it is happening.
- Your wallet may show them as "sign message" or "signature request" rather than as a transaction.
- They can carry an expiry date and an amount, which may be very large.

A signed permit in the wrong hands works like an approval. The scammer submits it, then transfers your tokens.

## Why approval drainers work

A **drainer** is a site or script built to collect approvals and signatures from victims, then empty their wallets. Drainers succeed because the request looks routine.

The usual pattern:

1. You land on a fake site through a search ad, a reply on social media, a fake airdrop or a compromised project account.
2. The site asks you to connect your wallet, which is harmless on its own.
3. It then asks you to sign something: an approval, a permit, a Permit2 message or setApprovalForAll. It may be labelled "verify", "claim" or "login".
4. Once you sign, the drainer uses the permission to move your tokens to its own address, often within seconds.

The key point is that **you never sent the tokens yourself**. You gave someone permission, and they used it. That is why people are often confused about how funds left their wallet.

For more on drainers, fake airdrops and impersonation, see [how to avoid scams](/guides/avoid-scams).

## How to review and revoke approvals

You can see which contracts currently have permission to spend your tokens and remove the ones you no longer need.

### Tools that show your approvals

- **revoke.cash** lists the token and NFT approvals for an address across many networks and lets you revoke them.
- **Etherscan's Token Approval Checker** (on etherscan.io) shows approvals on Ethereum mainnet and lets you revoke them by connecting your wallet.

Both are read-only until you choose to revoke. Typing the domain yourself is wiser than clicking a link, because fake versions of these tools exist too.

### The steps

1. Open the tool and enter your address, or connect your wallet.
2. Choose the network. Approvals are separate on each network, so check every one you have used.
3. Review the list. Look for unlimited amounts, apps you do not recognise, and apps you no longer use.
4. Select an approval and choose revoke. Your wallet will ask you to sign a transaction that sets the allowance to zero.
5. Check that the approval disappears from the list once the transaction confirms.

### Revoking costs gas

Revoking is an on-chain transaction, so it costs a fee like any other. On mainnet that can add up if you have many approvals. On layer 2 networks it is usually cheap. If cost is a concern, check [the gas page](/gas) and revoke during a quieter period, starting with unlimited approvals on tokens you hold a lot of.

Permit and Permit2 signatures need a little extra care. Revoking the token's approval to Permit2 removes the base permission that Permit2 signatures rely on. A signature that has not yet been used on-chain does not always appear in approval lists, so if you think you signed something malicious, moving your funds to a new address may be the more reliable response.

## If you think you signed something bad

Act quickly:

1. Revoke the approval if you can identify it.
2. Move remaining tokens to a different wallet, ideally one whose recovery phrase has never been typed on the device you used.
3. Do not respond to anyone offering to recover your funds. These offers are almost always a second scam.

## Habits that lower your risk

- **Read before you sign.** If a request mentions approve, permit, Permit2 or setApprovalForAll and you did not expect it, reject it.
- **Treat "sign to verify" with suspicion.** Legitimate sites rarely need you to sign token permissions just to log in.
- **Limit amounts.** Edit approvals to the amount you need when your wallet allows it.
- **Use two wallets.** Keep most funds in a wallet you rarely connect to apps, and use a separate one with small balances for trying new things.
- **Review regularly.** Check your approvals every few months, and after any time you have used a new or unfamiliar app.
- **Consider a hardware wallet.** For larger holdings, a hardware wallet keeps your keys offline and shows what you are signing on its own screen. It cannot stop you approving a bad request, but it does make you confirm each one on a separate device. See [how to set up a hardware wallet](/guides/hardware-wallet) and the [wallet comparison](/wallets).
- **Never blind-sign.** If your hardware wallet cannot show what a request does, reject it.

A cockpit checklist exists because routine actions are where attention slips. Treat every approval the same way, however familiar the app looks.

For more terms, see [the glossary](/glossary).
