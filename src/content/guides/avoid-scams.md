---
title: "Spot and avoid crypto scams"
summary: "How common crypto scams work, from wallet drainers to fake support and address poisoning, and what to do if you have been targeted."
order: 5
reviewed: 2026-12-09
affiliate: false
partners: []
nextSteps: [buy, protect]
---

Most people who lose crypto are not hacked in a technical sense. They are persuaded to sign a transaction, share a recovery phrase, or send funds to the wrong place. Scams follow recognisable patterns, and once you know them they become much easier to spot.

This guide covers the most common scams on Ethereum, how to check and revoke token approvals, and what to do if something goes wrong.

## Wallet drainers and malicious signatures

A wallet drainer is a website designed to trick you into signing something that hands over your assets. It often looks like a real app, an airdrop page or an NFT mint.

The danger is not only in sending tokens. Some signatures give a contract permission to move your tokens later. Three types deserve attention:

- **Token approvals.** A normal part of using apps. You allow a contract to spend a token on your behalf. An "unlimited" approval to a malicious contract lets it take that token whenever it wants.
- **Permit signatures.** An off-chain message that grants an approval without a regular transaction. It may look like a harmless "sign this message" request, costs no gas, and can still give away your tokens.
- **setApprovalForAll.** Used for NFTs. It gives a contract control over every NFT in a collection you hold.

How to protect yourself:

- Read what your wallet shows before you confirm. If it mentions approvals, permits or "set approval for all" and you did not expect that, reject it.
- Never blind-sign on a hardware wallet. If the screen shows data you cannot understand, reject it.
- Keep most funds in a wallet you rarely connect to apps, and use a separate wallet with small balances for experimenting.

## Fake support, impersonation and airdrops

Real support teams do not contact you first through direct messages. Scammers do.

The pattern is familiar. You post a question in a Discord server, on X or in a Telegram group. Within minutes, someone messages you claiming to be support or a moderator. They send a link to "fix", "sync" or "validate" your wallet, or ask for your recovery phrase.

Rules of thumb:

- Treat any unsolicited direct message about your wallet as a scam.
- Only use support channels you find yourself on the company's official website.
- Nobody legitimate will ever ask for your recovery phrase. See [Protect your recovery phrase](/guides/recovery-phrase).
- Impersonators copy names, logos and profile pictures exactly. Verified badges can be bought or faked.

Scammers also create fake accounts for founders, exchanges and staking protocols, and reply to real posts with links to fake sites. This site is independent and will never message you first.

### Fake airdrops and claim sites

An airdrop is a free token distribution. Real ones exist, which is why fake ones work.

Warning signs:

- Random tokens appear in your wallet with a website name in the token's name. Do not visit it. Interacting with it can lead to a drainer.
- A "claim" page asks you to connect your wallet and sign an approval or permit.
- You are told you must pay a fee or send ETH first to receive the airdrop.
- The link came from a reply, a DM or an ad rather than the project's official website.

If you are unsure whether an airdrop is real, find the project's official site yourself and check their announcements. When in doubt, skip it. Missing a real airdrop costs you a small opportunity. A fake one can cost you everything in the wallet.

## Address poisoning

Ethereum addresses are long, so many people only check the first and last few characters. Scammers exploit this.

Here is how it works. A scammer generates an address that starts and ends with the same characters as one you use often. They send a tiny or zero-value transaction from that address so it appears in your history. Later, you copy the address from your history and send funds to the scammer instead.

To avoid it:

- Never copy an address from your transaction history.
- Use your wallet's address book for addresses you send to regularly.
- Check the full address, not just the first and last characters.
- On a hardware wallet, compare the full address on the device screen.
- Send a small test amount first for any large or first-time transfer.

## Fake apps, extensions and search ads

Scammers publish fake wallet apps, browser extensions and websites that look identical to the real ones. They also buy search ads, so the top result for a wallet's name can lead to a copy.

Lower-risk habits:

- Type addresses directly or use bookmarks for sites you use often.
- Skip sponsored search results for anything crypto-related.
- Install wallet apps only via links on the maker's official website, and check the publisher name in the app store.
- Be wary of browser extensions you did not specifically seek out.

## Investment scams

### Pig-butchering and romance scams

These are slow, patient scams and some of the most costly. The name comes from the idea of "fattening up" a victim before taking everything.

They often start with a wrong-number text, a dating app match or a friendly social media contact. Over weeks, the scammer builds trust, then mentions a trading platform that has made them money. They help you make a small deposit. The platform shows impressive gains, and you may even withdraw a little.

Then you deposit more. When you try to withdraw, there are "taxes", "fees" or "verification charges" to pay first. The money never comes out, because the platform was fake from the start.

Warning signs:

- A new online contact steers the conversation toward investing.
- They recommend a specific platform or app you have never heard of.
- Returns look unusually high and steady.
- You are asked to pay fees to withdraw your own money.

If someone you have never met in person is coaching you on investments, stop and talk to a friend or family member you trust before sending anything.

### "Guaranteed returns" offers

No real investment in crypto has guaranteed returns. Prices move, protocols fail and yields change. Anyone promising fixed daily profits, doubling schemes or "risk-free" yield is either mistaken or running a scam.

Common versions include fake trading bots, "send 1 ETH and get 2 back" giveaways, and cloud mining or staking services with returns far above what is normal. For a realistic picture of what staking and other yields involve, see the [yields page](/yields). This is not financial advice.

## How to check and revoke token approvals

Approvals you granted months ago can still be active. It is good practice to review them every so often, much like a routine walk-around inspection.

Tools that show your approvals include revoke.cash and Etherscan's token approval checker. Many wallets now offer a similar view too. The general process:

1. Open the tool by typing its address directly.
2. Connect your wallet or paste your address to view approvals.
3. Look for approvals to contracts you do not recognise, or unlimited approvals you no longer need.
4. Revoke them. Each revoke is a transaction and costs a small amount of [gas](/gas).

Revoking cannot undo a theft that has already happened, but it can stop further losses.

## If you've been scammed

Act quickly and calmly. Speed matters.

1. **Stop.** Do not send more money, sign anything else, or reply to the scammer.
2. **Revoke approvals** for any contract you interacted with, using the steps above.
3. **Move remaining funds** to a new wallet with a new recovery phrase. If your phrase may be exposed, assume the whole wallet is compromised. See [Protect your recovery phrase](/guides/recovery-phrase).
4. **Record everything.** Save addresses, transaction hashes, screenshots, website addresses and messages.
5. **Report it.** In the US, file a report with the FBI's Internet Crime Complaint Center (IC3). Elsewhere, contact your local police or national fraud reporting service. If an exchange was involved, contact its official support as well.
6. **Beware recovery scams.** After a loss, people may contact you offering to recover your funds for a fee. These are almost always scams targeting victims a second time.

Being scammed is not a sign of foolishness. These operations are professional and persistent, and telling others what happened helps them avoid the same trap.
