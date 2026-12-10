# ethfi.xyz

An independent, plain-English window onto Ethereum: live network conditions, gas costs, staking yields with their risks, a pre-flight checklist for newcomers, and seven short guides. Operated by Dinosaur Dog, LLC.

- **Look:** "Aura + instruments", with light and dark modes and subtle aviation touches (ATIS strip, Zulu time, heading ring, challenge/response checklist).
- **Stack:** Astro static site on Cloudflare Pages, with a few Pages Functions under `/api/*` and an edge middleware that writes live numbers into the HTML.
- **Trust:** no cookies, no wallet connect, no third-party scripts except Cloudflare's cookieless analytics, strict CSP/HSTS, disclosed partner links, exchange links hidden for UK visitors (fail closed).

Design and plan: `docs/superpowers/specs/2026-12-08-ethfi-site-design.md`, `docs/superpowers/plans/2026-12-08-ethfi-site.md`.

---

## Owner checklist: going live (about an hour, once)

### 0. Keep the owners anonymous (do this first)
The site names only the operating company. Keep every account and public record from leading back to a person:
- **This repository stays private** (GitHub → Settings → General → Danger Zone → Change visibility → Private). In the DD-Builder organisation, set your membership to private (organisation → People → your name → Private).
- **Email:** Cloudflare Email Routing only *receives* mail. If you reply from your personal inbox, your name and address go out. Send replies from `hello@ethfi.xyz` through a mail service that supports a custom domain (for example Fastmail or Proton), with "ethfi" as the sender name.
- **Newsletter:** US law requires a postal address in every marketing email. Give Buttondown a PO box, a virtual mailbox, or your registered agent's mail-forwarding address, never a home address. Sender name: "ethfi".
- **Partner programmes and Cloudflare:** apply as Dinosaur Dog, LLC with the business address and a role email address (for example `partners@ethfi.xyz`). Your EIN goes only on tax forms, which aren't public.
- **Domain:** keep Cloudflare's WHOIS redaction on (the default).
- **Git:** if you ever commit yourself, use your GitHub "noreply" email address (GitHub → Settings → Emails → Keep my email address private).
- **Nothing personal on the site:** no names, photos, bios, cities, client names or event names. Company-level credentials only.

### 1. Deploy on Cloudflare Pages
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → choose this repository.
2. Build settings: framework preset **Astro**, build command `npm run build`, output directory `dist`. Production branch: `main`.
3. **Settings → Variables and secrets** (Production):
   - `NODE_VERSION` = `22`
   - `PUBLIC_CF_ANALYTICS_TOKEN` = your Web Analytics token (step 3). This is read at build time.
   - `BUTTONDOWN_API_KEY` = your Buttondown API key, as an **encrypted secret** (step 4).
4. **Custom domains** → add `ethfi.xyz` and `www.ethfi.xyz`. Cloudflare creates the DNS records. Add a redirect rule from `www` to the apex.

### 2. Lock down the domain (Cloudflare → ethfi.xyz)
- **DNS → Settings → DNSSEC:** enable it. Cloudflare Registrar applies it automatically.
- **Domain Registration → Auto-renew:** on. The domain currently expires 2028-08-20; consider extending it to the maximum.
- **SSL/TLS:** Full (strict); **Always Use HTTPS** on; **HSTS** is already sent by the site.

### 3. Analytics (cookieless)
**Analytics & Logs → Web Analytics → Add a site** → copy the token into `PUBLIC_CF_ANALYTICS_TOKEN` and redeploy. No cookie banner is needed.

### 4. Email list (gas alerts + weekly "network weather")
1. Create a free account at buttondown.com and name the newsletter (e.g. "ethfi network weather").
2. In Buttondown settings, **turn on double opt-in** (confirmation email). The privacy page promises this.
3. Copy the API key into the `BUTTONDOWN_API_KEY` secret and redeploy.
4. Until the key is set, the signup forms show "Email updates open soon". Nothing breaks.
5. **Rate-limit the signup form** so nobody can script it to send confirmation emails to strangers: Cloudflare → ethfi.xyz → Security → WAF → Rate limiting rules → create rule. Match *URI Path equals `/api/subscribe`* and *Request Method equals `POST`*; limit **5 requests per 10 seconds per IP** (the free plan allows one rule and a 10-second period); action *Block* for 10 seconds.

### 4b. Weekly "network weather" Worker (`workers/weather/`)
A small scheduled Worker records gas and load every 15 minutes, writes a weekly report every Monday at 13:07 UTC, and can email it and post it to Bluesky. Every outbound channel starts **off**.

1. **Create the store:** Cloudflare → Storage & Databases → KV → Create namespace `ethfi-weather`. Copy its ID into `workers/weather/wrangler.toml` (replace `REPLACE_WITH_KV_NAMESPACE_ID`), commit, push.
2. **Deploy the Worker:** Workers & Pages → Create → Import a repository → this repo, **root directory `workers/weather`**. The cron schedules come from `wrangler.toml`.
3. **Let the site read it:** Pages project → Settings → Bindings → add KV namespace, variable name **`WEATHER`**, namespace `ethfi-weather`. Redeploy the site. `/weather` and `/feed/weather` show reports once the first Monday has passed (a report needs at least 12 samples).
4. **Secrets** (Worker → Settings → Variables and Secrets, type *Secret*): `ADMIN_TOKEN` (any long random string), and when ready `BUTTONDOWN_API_KEY`, `BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD` (an *app password* from Bluesky settings, not the account password).
5. **Preview before anything sends:** `curl -H "Authorization: Bearer <ADMIN_TOKEN>" https://ethfi-weather.<your-subdomain>.workers.dev/preview` returns this week's subject, email text and post text. It never sends.
6. **Turn channels on gradually** (plain variables in `wrangler.toml` or the dashboard):
   - `EMAIL_MODE`: `off` → `draft` (creates a Buttondown draft you review and send by hand) → `send`.
   - `SOCIAL_MODE`: `off` → `send` (one Bluesky post per week).
   - `ALERT_MODE`: `off` → `send` (a "gas is unusually low" email, at most once a week).
   Each week's email and post is recorded in KV, so a re-run never sends twice.

Once the list is big enough: one clearly labelled sponsor per email, never more.

### 5. Contact address
**Email → Email Routing:** create `hello@ethfi.xyz` and forward it to your inbox. It's used on About, Privacy, Domain and the widget page.

### 6. Partner programmes (this is where the money comes from)
Apply in this order. Tax season peaks January–April, so do the tax partners first.

| Order | Partner | Where it appears |
|---|---|---|
| 1 | Koinly, CoinTracker | Tax guide, checklist step 6 |
| 2 | Trezor, Ledger | /wallets, hardware-wallet guide, checklist step 3 |
| 3 | Coinbase, Kraken | Exchange guide, checklist step 2 (hidden in the UK) |

When a programme gives you a tracking link, paste it into `affiliateUrl` for that company in **`src/data/affiliates.ts`**, commit, and push. Until then, links go to the company's plain website and earn nothing. Keep the `terms` line honest if a programme pays differently.

### 7. Read before launch
The thirteen guides in `src/content/guides/` were written carefully, but from memory and without web access. Please read them, and check these points in particular:
- **Taxes:** Form 1099-DA timing (gross proceeds for 2025 transactions; basis for covered assets from 2026), the 2025 repeal of the DeFi broker rule, per-wallet cost basis from 2025 (Rev. Proc. 2024-28), staking income (Rev. Rul. 2023-14). Check against irs.gov/filing/digital-assets.
- **Wallets:** model names and the price bands on `/wallets`.
- **Scams guide:** the current name of Etherscan's token-approval tool.
- **Exchanges:** that the US licensing wording still matches the current rules.
- **Gas fees:** the 12.5%-per-block base fee change and the "quieter on weekends" pattern (worded as a tendency).
- **Layer 2s:** how long blob data is kept (written as "roughly a few weeks", about 18 days), ZK withdrawal times, and the L2BEAT "Stages" summary.
- **Token approvals:** Etherscan's tool name ("Token Approval Checker") and the note that unused Permit2 signatures may not show in approval lists.
- **ETFs vs holding:** the wash sale paragraph (the most important to check), the Form 1099 / 1099-DA wording, and the fee-waiver line. Staking inside ETFs is deliberately left as "check the prospectus".

Update the `reviewed:` date in a guide's frontmatter whenever you re-check it.

### 8. Confirm the data sources after the first deploy
The build sandbox couldn't reach these APIs, so the code follows their documented formats. After deploying, open each one:
- `https://ethfi.xyz/api/chain`: should show `"status":"ok"` and a block number.
- `https://ethfi.xyz/api/price`: ETH price from CoinGecko.
- `https://ethfi.xyz/api/yields`: staking pools from DefiLlama (`yields.llama.fi/pools`). If it says unavailable, check whether DefiLlama moved the endpoint and update `YIELDS_URL` in `src/lib/yields.ts`. Pools are matched by token symbol plus a loose project-name pattern, so renamed slugs usually still match.
- Or run all checks at once: `node scripts/check-live.mjs https://ethfi.xyz` (read-only; checks the APIs, security headers, sitemap, feeds and the HTTPS redirect).
- Sign up with your own email and confirm that Buttondown sends the confirmation. If Buttondown rejects the request, check its API docs for the subscriber field name (`email_address`) in `src/lib/subscribe.ts`.

---

## Developing

```bash
npm install
npm run build          # static site → dist/
npm run preview        # Cloudflare Pages locally (functions + headers) on :8788
npm test               # unit tests (Vitest)
npm run e2e            # browser tests (Playwright; mocks the live APIs)
```

Put local secrets in `.dev.vars` (git-ignored), e.g. `BUTTONDOWN_API_KEY=...`.

### Where things live
| Path | What |
|---|---|
| `src/pages/` | Pages: home, gas, yields, wallets, guides, trust pages, widget, embed |
| `src/components/` | Hero globe, readouts, checklist, conditions, staking range, signup, partner links |
| `src/content/guides/` | The guides (Markdown) |
| `src/data/affiliates.ts` | **Every partner and link, in one place** |
| `src/data/checklist.ts` | Pre-flight checklist steps |
| `src/lib/` | Tested logic: data fetching, gas maths, verdicts, formatting, rendering |
| `src/scripts/` | Browser code: live polling, globe animation, geo gate |
| `functions/` | Cloudflare Pages Functions (`/api/*`) and the edge middleware |
| `public/_headers` | Security headers (CSP, HSTS…) |

### Rules the code enforces (please keep them)
- Every partner link goes through `AffiliateLink` (`rel="sponsored"`, labelled "partner"); pages with them set `affiliate` on the layout to show the commission notice.
- Exchange links ship hidden and appear only when `/api/geo` confirms a non-restricted country (`RESTRICTED` in `src/lib/geo.ts`).
- Live numbers show their source and age; on failure they show "Data unavailable", never stale values.
- Never describe yields or products as "guaranteed" or "safe".
- Scripts must be external files (the CSP forbids inline scripts).
