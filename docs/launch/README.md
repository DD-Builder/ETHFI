# ethfi.xyz launch kit

Ready-to-paste copy for launching ethfi.xyz. Everything here is written in a neutral "we" or "I built" voice with no personal details. Keep it that way when you edit.

| File | What it's for |
|---|---|
| [show-hn.md](show-hn.md) | Hacker News "Show HN" titles, first comment, how to handle replies |
| [reddit.md](reddit.md) | Drafts for r/ethereum, r/ethfinance (daily thread), r/CryptoCurrency |
| [social.md](social.md) | Launch post + 4 follow-ups each for Farcaster, X, Bluesky |
| [outreach.md](outreach.md) | Widget email to bloggers/newsletters, newsletter tip, ethereum.org listing PR |
| [rates.md](rates.md) | DeFi rates page: Reddit, social thread, weekly "Rates Monday" post, widget pitch email, search targets |
| [partner-applications.md](partner-applications.md) | Application text for Ledger, Trezor, Koinly, CoinTracker, ZenLedger, Coinbase, Kraken |

---

## Launch-day runbook

Times are US Eastern. Post from accounts that don't lead back to a person (see the "Keep the owners anonymous" section of the repository README).

### Day 0: verify (the day before posting)
1. [ ] Open https://ethfi.xyz on desktop and phone, light and dark mode. The globe ripples with new blocks; the ATIS strip shows an edition letter, base fee, load, ETH price and a condition (CAVU / FAIR / MARGINAL).
2. [ ] Check `/api/chain`, `/api/price`, `/api/yields` return `"status":"ok"` (or equivalent) with current values.
3. [ ] Compare the base fee with one other gas tracker and the ETH price with one other price source. Spot-check two staking yields against DefiLlama.
4. [ ] View source (not the browser inspector) on the home page and `/gas`: real numbers should be in the HTML, not placeholders.
5. [ ] "Is now a good time to send?" shows a verdict and dollar costs. The "If I stake" calculator on /yields works for 1, 10 and 32 ETH. /staking-queue shows a reading from the last hour.
6. [ ] Run the pre-flight checklist to the end ("Bravo Zulu. Cleared for takeoff.").
7. [ ] Load `/widget` and paste the iframe snippet into a blank test page.
8. [ ] Every partner link is labelled "partner"; `/how-we-earn` lists every partner and the site's own financial interests.
9. [ ] Email signup: either works with double opt-in, or shows "Email updates open soon". Don't promote `/weather` until it's live.
10. [ ] Re-read the thirteen guides for anything out of date (tax dates, wallet models).
11. [ ] Record a 10–15 second screen capture of the globe for social posts (see `social.md`).
12. [ ] Make sure `hello@ethfi.xyz` receives mail and you can reply from it.

### Day 1: Show HN (a Tuesday, Wednesday or Thursday, 8–10am ET)
1. [ ] Post with one title from `show-hn.md`, URL `https://ethfi.xyz`.
2. [ ] Immediately add the first comment from `show-hn.md`.
3. [ ] Stay available for 3–4 hours to answer comments. Fix small bugs live and say so in-thread.
4. [ ] Don't share the HN link anywhere asking for upvotes.

### Days 2–3: Reddit and social
1. [ ] Day 2: post the r/ethereum draft (check rules first). Leave the r/ethfinance comment in that day's Daily General Discussion.
2. [ ] Day 3: r/CryptoCurrency, only if your account meets its karma/age requirements and the rules allow it.
3. [ ] Day 2: Farcaster (/ethereum channel), X and Bluesky launch posts with the globe clip. Space the follow-ups over the next 7–10 days, one per day at most.
4. [ ] Reply to every genuine question; ignore bait.

### Week 1–2: newsletters, widget, listings
1. [ ] Send the newsletter tip (`outreach.md` b) to 3–5 Ethereum newsletters. Confirm each is still publishing first.
2. [ ] Send the widget email (`outreach.md` a) to 10–20 relevant blogs/newsletters, personalised, one at a time. No follow-up chains; at most one polite follow-up after a week.
3. [ ] Check ethereum.org's current listing criteria and, if the site qualifies, open the PR (`outreach.md` c).
4. [ ] Apply to partner programmes in the order in `partner-applications.md` (tax partners first).

### Late December to January: tax push
1. [ ] Re-check the US tax guide against irs.gov (Form 1099-DA, staking income) and update its `reviewed:` date.
2. [ ] Confirm Koinly/CoinTracker partner links are live.
3. [ ] Early January: one social post per network pointing to the tax guide and checklist step 6. Factual, no deadline pressure beyond the real filing dates.
4. [ ] If the weekly email is live, give the tax guide one line in an early-January edition.

---

## What not to do
- Don't use personal names, photos, locations, employers or life stories anywhere, including replies and DMs.
- Don't call yields or products "safe" or "guaranteed". Don't use "moon", "alpha", "don't miss", countdowns or any urgency.
- No giveaways, airdrops, contests or token talk. The site has no token.
- No exclamation marks, no emojis, no hashtag stuffing (one or two relevant tags at most where the network uses them).
- Don't claim traffic, user counts, press coverage or endorsements.
- Don't ask for upvotes, likes or reposts, and don't use multiple accounts or friends to vote.
- Don't post the same text to many subreddits/channels in one day. Tailor each one and space them out.
- Don't hide partner links. If someone asks how the site earns money, answer plainly and link `/how-we-earn`.
- Don't imply any connection to ether.fi or the ETHFI token. Say "not affiliated with ether.fi" whenever the name causes confusion.
- Don't argue with critics. Thank them, fix what's valid, move on.
- Don't DM people who didn't ask, and don't cold-email the same person twice in a week.
