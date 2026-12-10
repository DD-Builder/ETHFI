---
title: "Protect your recovery phrase"
summary: "Your recovery phrase is the master key to your crypto. Learn how to store it, who should never see it, and what to do if it is exposed."
order: 4
reviewed: 2026-12-09
affiliate: false
partners: []
nextSteps: [protect]
---

Your recovery phrase is the single most important thing to protect in crypto. It is a list of ordinary words, usually 12 or 24, that can rebuild your entire wallet on any compatible device. Anyone who has those words has your money. Anyone who loses them, along with their device, has lost their money.

This guide explains what the phrase is, the one rule that prevents most theft, and practical ways to store it.

## What a recovery phrase is

When you create a wallet, it generates a recovery phrase. You may also see it called a seed phrase, secret recovery phrase or mnemonic. The words come from a standard list of 2,048 words, and their order matters.

From that phrase, your wallet mathematically derives your private keys, and from those, your addresses. That means:

- **The phrase is the wallet.** Your device or app is just a convenient way to use it.
- **It works anywhere.** Enter the phrase into another compatible wallet and you get the same accounts and funds.
- **It cannot be changed.** You cannot reset or update a phrase. If it is compromised, the only fix is a new wallet with a new phrase.
- **Nobody else has a copy.** There is no company holding a backup and no password reset.

If you keep your coins on an exchange, you do not have a recovery phrase for those coins. The exchange holds the keys. This guide is for self-custody wallets, including hardware wallets. See [How to set up a hardware wallet](/guides/hardware-wallet).

## The one rule

**Nobody legitimate will ever ask for your recovery phrase.**

Not wallet support. Not exchange support. Not a "wallet validation" or "sync" website. Not an airdrop claim page. Not a moderator in a Discord or Telegram group. Not a recovery service. Not a friend who is "just helping". Not us.

If anyone asks, it is a scam, every time, no matter how official it looks or how urgent it sounds. You will only ever type your recovery phrase into a wallet when you are restoring that wallet yourself, ideally on a hardware wallet's own screen.

Scammers know this rule, so they work around it with pressure. Common lines include "your wallet is compromised, verify it now", "your account will be frozen" and "enter your phrase to receive your refund". Urgency is the warning sign. Read [Spot and avoid crypto scams](/guides/avoid-scams) for more examples.

## Keep it off every device

The lowest-risk place for your phrase is somewhere no internet-connected device can see. That rules out more than people expect.

Never put your recovery phrase:

- Into any website, form or browser extension prompt
- Into a phone or computer as a note, document or text file
- Into a photo or screenshot, including "hidden" albums
- Into cloud storage, email drafts or messaging apps, even sent to yourself
- Into a password manager's notes field
- Into an AI chatbot, to "check" it or for any other reason

Each of these can be synced, backed up, hacked or read by malware without you knowing. Photos and cloud backups are a particularly common source of theft, because they quietly copy themselves to servers you do not control.

When you need to restore a wallet, a hardware wallet that lets you enter the words on the device itself is the lowest-risk option.

## Paper, metal and where to store it

### Paper vs metal

Most people start with paper, which is fine if stored well. Metal backups add durability.

| | Paper | Metal |
| --- | --- | --- |
| Cost | Nearly free | Moderate |
| Fire | Burns | Good models survive house fires |
| Water | Can smudge or rot | Resistant |
| Ease of setup | Very easy | Takes some time |
| Discreet | Easy to hide | Bulkier |

Tips for either:

- Write clearly in pen, with each word numbered.
- Double-check every word against the device before you finish.
- Write only the words. Do not label it "crypto recovery phrase" in large letters.
- For metal, buy from a reputable seller and avoid products that ask you to set them up through a website or app.

You only need the first four letters of each word on the standard list to identify it uniquely, which is why some metal plates only stamp four letters. Writing the full words is still clearer.

### Where to keep it

Think about two threats: someone finding the phrase, and the phrase being destroyed.

A common, sensible approach:

- **Keep two copies in two separate locations.** For example, one at home and one at a trusted relative's home or in a bank safe deposit box.
- **Protect against fire and water.** A fireproof safe, a sealed bag, or a metal backup helps.
- **Keep it away from the device.** If a burglar takes your hardware wallet, they should not find the phrase in the same drawer.
- **Tell as few people as possible.** Every extra person who knows where it is adds risk.

Like a pilot's checklist, the point is to decide the routine once, calmly, so you are not improvising under stress later.

## Passphrases and split backups

Some people add extra layers. Each one reduces one risk and adds another.

### The optional passphrase

Many wallets let you add a passphrase on top of the recovery phrase, creating a separate hidden wallet. If someone finds your words alone, they cannot reach the funds protected by the passphrase.

The tradeoff: forget the passphrase, or its exact spelling and capitalisation, and the funds are lost permanently. Store the passphrase separately from the recovery phrase, and make sure it is recoverable. The [hardware wallet guide](/guides/hardware-wallet) explains this in more detail.

### Splitting across locations

Some people split a phrase into parts stored in different places. Simply cutting a 24-word list in half is a weak approach, because each half reveals a lot and losing either half can lock you out. If you want this kind of setup, look at purpose-built options such as multisignature wallets or wallets that support standard secret-sharing schemes. These are more complex, so only use them once you are comfortable with the basics.

For most people, a single phrase stored well in two locations is the right balance.

## Plan for inheritance

If something happens to you, could your family recover your funds? Without a plan, crypto can be lost forever.

A simple starting point:

- Write a letter explaining what you hold, which wallet you use, and where the backups are. Do not include the phrase itself in the letter.
- Store that letter with your will or with someone you trust.
- Make sure at least one trusted person knows the letter exists.
- Review it when your setup changes.

For larger amounts, consider speaking to an estate lawyer who understands digital assets. This is not legal advice, and rules differ by country.

## If you think it has been exposed

If your phrase may have been seen, photographed, typed into a website or stored digitally, act as if it has been stolen. Do not wait to see whether funds move. Theft often happens within minutes, sometimes automatically.

1. **Set up a new wallet with a new recovery phrase.** If you use a hardware wallet, reset it or use a second device and generate a fresh phrase.
2. **Back up the new phrase properly** on paper or metal.
3. **Move all funds from the old wallet to the new one immediately.** Start with the most valuable assets. You will need a little ETH in the old wallet to pay [gas](/gas).
4. **Stop using the old wallet entirely.** Treat its phrase as public.
5. **Delete any digital copies** you find, but do not assume deletion makes the old phrase usable again.

If funds have already been taken, see the "if you've been scammed" section of [Spot and avoid crypto scams](/guides/avoid-scams). Be wary of anyone offering to recover stolen crypto for a fee.
