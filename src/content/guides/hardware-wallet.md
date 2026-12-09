---
title: "How to set up a hardware wallet"
summary: "Buy, set up and test a hardware wallet step by step, so you hold your own Ethereum keys instead of trusting an exchange."
order: 2
reviewed: 2026-12-09
affiliate: true
partners: [ledger, trezor]
---

A hardware wallet is a small device that keeps your private keys offline. When you send funds, the transaction is signed inside the device, and your keys never touch your phone or computer. For most people holding more than a small amount of ETH, it is one of the most effective upgrades you can make.

This guide walks through buying one, setting it up and testing it. The steps are written in general terms because each maker's screens differ slightly. Always follow the instructions on your own device's screen and the maker's official documentation. Nothing here is financial advice.

## Why use a hardware wallet

There are two basic ways to hold crypto.

| | Exchange custody | Self-custody (hardware wallet) |
| --- | --- | --- |
| Who holds the keys | The exchange | You |
| If the company fails | Withdrawals can freeze | Your funds are unaffected |
| If you lose access | Account recovery through support | Only your recovery phrase can restore it |
| Main risk | Company failure, account takeover | Losing or exposing your recovery phrase |

Exchanges are convenient for buying and selling. But coins left on an exchange are a promise from that company, not coins you control. History has several examples of exchanges that stopped withdrawals.

A hardware wallet is lower-risk than leaving coins on an exchange, and lower-risk than a wallet app on an internet-connected phone, because malware on your computer cannot read the keys. It does not protect you from everything. If you approve a malicious transaction or reveal your recovery phrase, the device cannot save you.

For a side-by-side look at popular devices, see the [wallet comparison](/wallets).

## Buy it the right way

Where you buy the device matters as much as which one you buy.

- **Buy directly from the maker's official store, or from a reseller the maker lists as authorised.** Type the maker's web address yourself rather than clicking a search ad.
- **Never buy second-hand.** That includes eBay, marketplaces and "barely used" listings. A tampered device can come with a recovery phrase the seller already knows.
- **Never accept a device that comes with a pre-filled recovery phrase.** A genuine device generates a fresh phrase during setup. A card with words already printed on it is a scam, every time.

When it arrives, check the packaging. Makers such as Ledger and Trezor describe what a genuine package looks like, including seals or tamper-evident features. If anything looks opened, re-wrapped or odd, contact the maker through their official website before using it.

Most devices also run a genuineness check during setup. Let it run, and do not skip it.

## Set it up step by step

Set aside 30 quiet minutes. Do this at home, not in a café, and with no cameras pointing at your desk.

### 1. Initialise on the device itself

Power on the device and choose to set it up as a new wallet. The device will generate a new recovery phrase, usually 24 words. The phrase must be shown on the device's own screen, never on your computer or phone.

### 2. Write down the recovery phrase on paper

Use the card that came in the box, or plain paper and a pen. Write each word clearly, in order, numbered. Do not photograph it, type it, or save it anywhere digital. Read [Protect your recovery phrase](/guides/recovery-phrase) for how to store it.

### 3. Verify the phrase

The device will ask you to confirm some or all of the words. This checks that you wrote them correctly. Take your time. A single wrong word can make the backup useless.

### 4. Set a PIN

Choose a PIN you will remember but that is not obvious, such as a birthday. The PIN protects the device if someone picks it up. After a set number of wrong attempts, most devices wipe themselves, which is fine as long as you have your recovery phrase.

### 5. Install the companion app

Download the maker's official app from their website or your phone's official app store. Check the publisher name carefully. Fake wallet apps are common. Connect the device and follow the prompts to add an Ethereum account.

You can also connect a hardware wallet to other wallet apps, such as browser extensions. The keys stay on the device either way.

### 6. Verify your receive address on the device

When you want to receive funds, the app will show an address. Before sending anything to it, check that the same address appears on the device's screen. Compare the whole address, not just the first and last few characters. Malware can swap addresses on your computer screen, but it cannot change what the device displays.

### 7. Send a small test amount first

Send a small amount from your exchange to the new address. Wait for it to arrive. Then, if you want extra assurance, send a small amount back out. Only after the test works should you move larger sums.

Like a preflight walk-around, it feels unnecessary right up until the one time it catches something.

## The optional passphrase

Many hardware wallets support an extra passphrase, sometimes called a "25th word". It is an advanced feature, and you do not need it to be well protected.

How it works:

- Your recovery phrase plus a passphrase creates a completely separate set of accounts.
- Anyone who finds only your recovery phrase sees the wallet without the passphrase, which you can leave empty or nearly empty.
- Every different passphrase opens a different wallet. There is no "wrong passphrase" error. A typo simply opens an empty wallet.

The benefit is protection if your recovery phrase is ever found. The cost is a new way to lose everything: if you forget the passphrase, or its exact spelling, capitals and spaces, your funds cannot be recovered by anyone.

If you use one, back it up separately from the recovery phrase, and make sure whoever might need to recover your funds knows how to find both. If that sounds like too much to manage, skip it for now.

## Keep firmware up to date

Firmware is the software running on the device. Makers release updates to fix security issues and add support for new features.

- Only update through the maker's official app.
- Never install firmware from a link in an email, text or direct message.
- Have your recovery phrase available before updating. Updates rarely go wrong, but it is good practice to know your backup is there.
- Read the update notes. Occasionally an update changes how a feature works.

You do not need to update the moment a release appears, but do not leave a device years out of date.

## Common mistakes

Most hardware wallet losses come from a short list of errors:

- **Typing the recovery phrase into a computer or phone.** Your device never needs you to do this. Any app or website asking for it is a scam.
- **Using a device or phrase that came pre-set.** Always generate a fresh phrase on the device.
- **Skipping the on-device address check.** The device screen is the source of truth.
- **Blind signing.** If the device shows a message you cannot read or understand, reject it. Read [Spot and avoid crypto scams](/guides/avoid-scams) to learn about malicious signatures.
- **Storing the phrase with the device.** If both are stolen together, the PIN is the only barrier.
- **Not testing the backup.** You can practise recovery on a spare device or after a reset, using a small balance.
- **Assuming the device is the money.** If the device breaks or is lost, your funds are fine. Your recovery phrase restores them on a new device, including one from a different maker that supports the same standard.

## Next steps

Once your device is set up and tested:

1. Store your recovery phrase properly using [Protect your recovery phrase](/guides/recovery-phrase).
2. Move funds from the exchange in stages, checking the address on the device each time.
3. Learn how scams target hardware wallet users in [Spot and avoid crypto scams](/guides/avoid-scams).
4. Compare devices and features on the [wallets page](/wallets) if you are still choosing.
