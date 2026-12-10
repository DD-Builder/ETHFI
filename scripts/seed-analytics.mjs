#!/usr/bin/env node
/**
 * Writes realistic SYNTHETIC analytics (SQL) for local development and screenshots.
 * Never run against the production database.
 *
 *   node scripts/seed-analytics.mjs 2500 > /tmp/seed.sql
 *   npx wrangler d1 execute analytics-local --local --file /tmp/seed.sql --config <dev config>
 */
const N = Number(process.argv[2] ?? 2000);
const DAYS = 30;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const wpick = (pairs) => { const t = pairs.reduce((a, p) => a + p[1], 0); let r = rnd() * t; for (const [v, w] of pairs) if ((r -= w) <= 0) return v; return pairs[0][0]; };
const q = (v) => (v == null ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const hex = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join("");

const CITIES = [
  ["US", "New York", "New York", 40.7, -74, "NA", "America/New_York", 9], ["US", "California", "San Francisco", 37.8, -122.4, "NA", "America/Los_Angeles", 6], ["US", "California", "Los Angeles", 34.1, -118.2, "NA", "America/Los_Angeles", 5],
  ["US", "Texas", "Austin", 30.3, -97.7, "NA", "America/Chicago", 4], ["US", "Illinois", "Chicago", 41.9, -87.6, "NA", "America/Chicago", 4], ["US", "Florida", "Miami", 25.8, -80.2, "NA", "America/New_York", 3],
  ["US", "Washington", "Seattle", 47.6, -122.3, "NA", "America/Los_Angeles", 3], ["US", "Colorado", "Denver", 39.7, -105, "NA", "America/Denver", 2], ["US", "Massachusetts", "Boston", 42.4, -71.1, "NA", "America/New_York", 2],
  ["CA", "Ontario", "Toronto", 43.7, -79.4, "NA", "America/Toronto", 4], ["CA", "British Columbia", "Vancouver", 49.3, -123.1, "NA", "America/Vancouver", 2],
  ["GB", "England", "London", 51.5, -0.1, "EU", "Europe/London", 6], ["DE", "Berlin", "Berlin", 52.5, 13.4, "EU", "Europe/Berlin", 4], ["DE", "Bavaria", "Munich", 48.1, 11.6, "EU", "Europe/Berlin", 2],
  ["NL", "North Holland", "Amsterdam", 52.4, 4.9, "EU", "Europe/Amsterdam", 3], ["FR", "Île-de-France", "Paris", 48.9, 2.4, "EU", "Europe/Paris", 3], ["CH", "Zurich", "Zurich", 47.4, 8.5, "EU", "Europe/Zurich", 2],
  ["ES", "Madrid", "Madrid", 40.4, -3.7, "EU", "Europe/Madrid", 2], ["PT", "Lisbon", "Lisbon", 38.7, -9.1, "EU", "Europe/Lisbon", 1], ["SE", "Stockholm", "Stockholm", 59.3, 18.1, "EU", "Europe/Stockholm", 1],
  ["IN", "Karnataka", "Bengaluru", 13, 77.6, "AS", "Asia/Kolkata", 3], ["SG", "Singapore", "Singapore", 1.3, 103.8, "AS", "Asia/Singapore", 3], ["JP", "Tokyo", "Tokyo", 35.7, 139.7, "AS", "Asia/Tokyo", 2],
  ["KR", "Seoul", "Seoul", 37.6, 127, "AS", "Asia/Seoul", 2], ["AE", "Dubai", "Dubai", 25.2, 55.3, "AS", "Asia/Dubai", 2], ["HK", "Hong Kong", "Hong Kong", 22.3, 114.2, "AS", "Asia/Hong_Kong", 1],
  ["AU", "New South Wales", "Sydney", -33.9, 151.2, "OC", "Australia/Sydney", 3], ["NZ", "Auckland", "Auckland", -36.8, 174.8, "OC", "Pacific/Auckland", 1],
  ["BR", "São Paulo", "São Paulo", -23.6, -46.6, "SA", "America/Sao_Paulo", 2], ["AR", "Buenos Aires", "Buenos Aires", -34.6, -58.4, "SA", "America/Argentina/Buenos_Aires", 1],
  ["NG", "Lagos", "Lagos", 6.5, 3.4, "AF", "Africa/Lagos", 2], ["ZA", "Gauteng", "Johannesburg", -26.2, 28, "AF", "Africa/Johannesburg", 1], ["KE", "Nairobi", "Nairobi", -1.3, 36.8, "AF", "Africa/Nairobi", 1],
];
const ORGS = ["Comcast Cable", "Verizon", "AT&T", "Charter Communications", "T-Mobile USA", "Deutsche Telekom", "BT", "Rogers", "Bell Canada", "Orange", "Vodafone", "Google Fiber", "Amazon.com", "Cloudflare WARP", "NTT", "Reliance Jio", "Singtel", "Telstra", null];

const SOURCES = [
  [["search", "Google", "google.com", "/"], 38], [["search", "Bing", "bing.com", "/"], 5], [["search", "DuckDuckGo", "duckduckgo.com", "/"], 4], [["search", "Brave Search", "search.brave.com", "/"], 2],
  [["direct", "Direct", null, null], 18], [["ai", "ChatGPT", "chatgpt.com", "/"], 5], [["ai", "Perplexity", "perplexity.ai", "/"], 2], [["ai", "Claude", "claude.ai", "/"], 1],
  [["social", "Reddit", "reddit.com", "/r/ethereum"], 7], [["social", "Reddit", "reddit.com", "/r/ethfinance"], 3], [["social", "X", "t.co", "/"], 3], [["social", "Hacker News", "news.ycombinator.com", "/item"], 3],
  [["social", "Farcaster", "warpcast.com", "/"], 1], [["referral", "ethereum.org", "ethereum.org", "/en"], 2], [["referral", "coingecko.com", "coingecko.com", "/en"], 1], [["email", "Email", null, null], 2],
];
const LAND = {
  search: [["/gas", 30], ["/guides/crypto-taxes-us", 14], ["/staking-queue", 10], ["/convert", 12], ["/staking-tokens", 9], ["/guides/defi-explained", 5], ["/guides/hardware-wallet", 6], ["/wallets", 5], ["/yields", 6], ["/glossary", 3]],
  ai: [["/staking-tokens", 8], ["/guides/crypto-taxes-us", 6], ["/staking-queue", 5], ["/gas", 4], ["/guides/defi-explained", 3]],
  social: [["/", 20], ["/weather", 4], ["/staking-queue", 4], ["/gas", 3]],
  direct: [["/", 20], ["/gas", 6], ["/widget", 1]],
  referral: [["/", 5], ["/gas", 4], ["/guides/start-here", 3]],
  email: [["/weather", 6], ["/gas", 2]],
};
// Next-step weights from each page. "aff:x" ends with a partner click; "exit" leaves.
const NEXT = {
  "/": [["/#check", 0], ["/guides/start-here", 10], ["/gas", 10], ["/yields", 8], ["/wallets", 6], ["/guides/choosing-an-exchange", 8], ["aff:coinbase", 3], ["aff:kraken", 1.5], ["aff:ledger", 1.5], ["exit", 30]],
  "/gas": [["/wallets", 5], ["/guides/choosing-an-exchange", 3], ["/convert", 4], ["/weather", 3], ["/guides/gas-fees-explained", 5], ["aff:ledger", 2], ["aff:coinbase", 1.5], ["exit", 55]],
  "/convert": [["/gas", 6], ["/wallets", 2], ["aff:ledger", 1], ["exit", 60]],
  "/wallets": [["aff:ledger", 14], ["aff:trezor", 11], ["/guides/hardware-wallet", 9], ["/guides/choosing-an-exchange", 5], ["exit", 30]],
  "/yields": [["/staking-tokens", 12], ["/guides/staking-and-restaking", 8], ["aff:koinly", 2], ["aff:ledger", 2], ["exit", 40]],
  "/staking-tokens": [["/yields", 12], ["/staking-queue", 6], ["aff:zenledger", 2], ["aff:koinly", 2], ["aff:ledger", 2], ["exit", 40]],
  "/staking-queue": [["/staking-tokens", 8], ["/yields", 8], ["aff:cointracker", 1.5], ["aff:zenledger", 1.5], ["exit", 50]],
  "/weather": [["/gas", 8], ["/staking-queue", 6], ["aff:ledger", 1], ["exit", 45]],
  "/guides/crypto-taxes-us": [["aff:koinly", 10], ["aff:cointracker", 7], ["aff:zenledger", 7], ["/guides/defi-explained", 3], ["exit", 45]],
  "/guides/defi-explained": [["/guides/token-approvals", 6], ["/guides/crypto-taxes-us", 6], ["aff:ledger", 4], ["aff:zenledger", 2], ["exit", 40]],
  "/guides/hardware-wallet": [["aff:ledger", 12], ["aff:trezor", 10], ["/guides/recovery-phrase", 8], ["exit", 30]],
  "/guides/start-here": [["/guides/choosing-an-exchange", 14], ["/gas", 4], ["aff:coinbase", 2], ["exit", 30]],
  "/guides/choosing-an-exchange": [["aff:coinbase", 12], ["aff:kraken", 8], ["/guides/hardware-wallet", 8], ["exit", 30]],
  "/guides/staking-and-restaking": [["/guides/crypto-taxes-us", 8], ["/staking-tokens", 5], ["aff:koinly", 2], ["exit", 35]],
  "/guides/gas-fees-explained": [["/guides/layer-2s-explained", 8], ["/gas", 5], ["aff:ledger", 1], ["exit", 40]],
  "/guides/recovery-phrase": [["/guides/avoid-scams", 8], ["aff:ledger", 3], ["exit", 35]],
  "/guides/token-approvals": [["aff:ledger", 4], ["aff:trezor", 3], ["exit", 40]],
};
const TITLES = { "/": "ethfi — Ethereum, plainly explained", "/gas": "Gas tracker — is now a good time to send?", "/wallets": "Hardware wallets: Ledger vs Trezor" };
const PLACE = { ledger: ["wallet-picks", "next-steps", "partner-box", "guide-top"], trezor: ["wallet-picks", "partner-box", "next-steps"], coinbase: ["next-steps", "checklist", "partner-box"], kraken: ["next-steps", "partner-box", "checklist"], koinly: ["partner-box", "next-steps", "guide-top", "checklist"], cointracker: ["partner-box", "next-steps"], zenledger: ["partner-box", "next-steps", "guide-top"] };
const LABEL = { ledger: "Ledger official store", trezor: "Trezor official store" };

const now = Date.now();
const out = ["DELETE FROM visits;", "DELETE FROM views;", "DELETE FROM clicks;", "DELETE FROM events;"];
let viewId = 1;
for (let i = 0; i < N; i++) {
  // Growth over the month plus a daily rhythm (busier in US/EU daytime).
  const dayAgo = Math.floor(Math.pow(rnd(), 1.6) * DAYS);
  const hour = wpick(Array.from({ length: 24 }, (_, h) => [h, 0.4 + Math.max(0, Math.sin(((h - 9) / 24) * Math.PI * 2)) * 2]));
  const started = now - dayAgo * 86_400_000 - (now % 86_400_000) + hour * 3_600_000 + Math.floor(rnd() * 3_600_000);
  if (started > now) continue;
  const [channel, source, refHost, refPath] = wpick(SOURCES);
  const c = wpick(CITIES.map((x) => [x, x[7]]));
  const mobile = rnd() < 0.56;
  const device = mobile ? (rnd() < 0.1 ? "tablet" : "mobile") : "desktop";
  const os = mobile ? wpick([["iOS", 6], ["Android", 4]]) : wpick([["macOS", 5], ["Windows", 5], ["Linux", 1], ["ChromeOS", 0.3]]);
  const browser = os === "iOS" ? wpick([["Safari", 7], ["Chrome", 2], ["Brave", 1]]) : wpick([["Chrome", 7], ["Safari", os === "macOS" ? 3 : 0.01], ["Firefox", 1.5], ["Edge", os === "Windows" ? 2 : 0.01], ["Brave", 1.2]]);
  const screen = device === "mobile" ? pick(["390×840", "430×930", "360×800", "390×840", "410×910"]) : device === "tablet" ? pick(["820×1180", "1020×1370"]) : pick(["1440×900", "1920×1080", "2560×1440", "1510×980", "1280×800"]);
  const vw = Number(screen.split("×")[0]);
  const lang = { US: "en-US", CA: "en-CA", GB: "en-GB", DE: "de-DE", NL: "nl-NL", FR: "fr-FR", ES: "es-ES", JP: "ja-JP", KR: "ko-KR", BR: "pt-BR", IN: "en-IN" }[c[0]] ?? "en";
  const campaign = channel === "social" && rnd() < 0.3 ? ["reddit", "social", "launch-week"] : channel === "email" ? ["buttondown", "email", "weekly-weather"] : null;

  let page = wpick(LAND[channel] ?? LAND.direct);
  const sid = hex(20), vid = hex(20);
  const views = [], clicks = [], events = [];
  let t = started, aff = 0, out_ = 0;
  for (let step = 1; step <= 9; step++) {
    const active = Math.round(Math.max(2000, (8000 + rnd() * 70000) * (page.startsWith("/guides") ? 2.2 : 1) * (mobile ? 0.8 : 1)));
    const scroll = Math.min(100, Math.round(20 + rnd() * 85 * (active > 30000 ? 1 : 0.6)));
    const id = viewId++;
    views.push({ id, ts: t, seq: step, path: page, active, scroll });
    // A few non-link taps and internal clicks for the click maps.
    const H = page.startsWith("/guides") ? (mobile ? 9800 : 6200) : mobile ? 5200 : 3400;
    for (let k = 0; k < Math.floor(rnd() * 3); k++) clicks.push({ view: id, ts: t + 4000 + k * 3000, path: page, kind: "el", target: pick(["p", "h2", "img", "div"]), place: "body", label: "", x: Math.round(rnd() * 1000), y: Math.round(rnd() * H), h: H, vw });
    if (page === "/convert") events.push({ ts: t + 5000, path: page, name: "tool", value: pick(["cv-eth", "cv-gwei", "fee-gas"]) });
    if (rnd() < 0.15) events.push({ ts: t + 7000, path: page, name: "open", value: "How is the wait calculated?" });
    t += active + Math.round(rnd() * 20000);
    const next = wpick(NEXT[page] ?? [["exit", 1]]);
    if (next.startsWith("aff:")) {
      const p = next.slice(4);
      aff++;
      const place = pick(PLACE[p]);
      clicks.push({ view: id, ts: t, path: page, kind: "aff", target: p, place, label: LABEL[p] ?? p[0].toUpperCase() + p.slice(1), x: place === "wallet-picks" ? (p === "ledger" ? 690 : 380) : 120 + Math.round(rnd() * 400), y: Math.round((place === "guide-top" ? 0.07 : place === "wallet-picks" ? 0.2 : 0.8 + rnd() * 0.15) * H), h: H, vw });
      break;
    }
    if (next === "exit") {
      if (rnd() < 0.08) { out_++; clicks.push({ view: id, ts: t, path: page, kind: "out", target: pick(["etherscan.io", "ethereum.org", "defillama.com", "beaconcha.in", "irs.gov"]), place: "body", label: "", x: Math.round(rnd() * 1000), y: Math.round(rnd() * H), h: H, vw }); }
      break;
    }
    clicks.push({ view: id, ts: t - 500, path: page, kind: "in", target: next, place: pick(["next-steps", "nav", "body", "hero"]), label: next, x: Math.round(rnd() * 1000), y: Math.round(rnd() * H), h: H, vw });
    page = next.replace("/#check", "/");
  }
  views.forEach((v, i) => { v.prev = views[i - 1]?.path ?? null; v.next = views[i + 1]?.path ?? null; });
  const last = Math.min(now, t);
  const totalActive = views.reduce((a, v) => a + v.active, 0);
  out.push(`INSERT INTO visits (sid, vid, day, started, last, entry, exit, pages, active_ms, max_scroll, channel, source, ref_host, ref_path, utm_source, utm_medium, utm_campaign, country, region, city, continent, lat, lon, tz, colo, asorg, device, browser, os, screen, vw, lang, theme, aff_clicks, out_clicks, events) VALUES (${[
    sid, vid, new Date(started).toISOString().slice(0, 10), started, last, views[0].path, views.at(-1).path, views.length, totalActive, Math.max(...views.map((v) => v.scroll)),
    channel, source, refHost, refPath, campaign?.[0], campaign?.[1], campaign?.[2], c[0], c[1], c[2], c[5], Math.round((c[3] + (rnd() - 0.5) * 0.6) * 10) / 10, Math.round((c[4] + (rnd() - 0.5) * 0.6) * 10) / 10, c[6], "SJC", pick(ORGS),
    device, browser, os, screen, vw, lang, rnd() < 0.45 ? "dark" : "light", aff, out_, events.length,
  ].map(q).join(", ")});`);
  for (const v of views) out.push(`INSERT INTO views (id, sid, ts, seq, path, title, prev, next, active_ms, scroll) VALUES (${[v.id, sid, v.ts, v.seq, v.path, TITLES[v.path] ?? null, v.prev, v.next, v.active, v.scroll].map(q).join(", ")});`);
  for (const k of clicks) out.push(`INSERT INTO clicks (sid, view_id, ts, path, kind, target, place, label, x, y, h, vw) VALUES (${[sid, k.view, k.ts, k.path, k.kind, k.target, k.place, k.label, k.x, k.y, k.h, k.vw].map(q).join(", ")});`);
  for (const e of events) out.push(`INSERT INTO events (sid, ts, path, name, value) VALUES (${[sid, e.ts, e.path, e.name, e.value].map(q).join(", ")});`);
}
process.stdout.write(out.join("\n") + "\n");
