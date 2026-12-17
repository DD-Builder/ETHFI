import { readdirSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { createRequire } from "node:module";
const { mockApi } = createRequire(import.meta.url)("./mockapi.cjs") as { mockApi: (p: Page, o?: object) => Promise<void> };

const PAGES = ["/", "/gas", "/yields", "/rates", "/wallets", "/guides", "/guides/start-here", "/guides/crypto-taxes-us",
  "/about", "/how-we-earn", "/disclaimer", "/privacy", "/domain", "/widget", "/atis", "/embed/gas", "/embed/rates", "/weather", "/glossary", "/convert", "/staking-tokens", "/staking-queue"];

test("security headers and footer trust lines", async ({ page }) => {
  const res = await page.goto("/");
  const h = res!.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(h["strict-transport-security"]).toContain("max-age=");
  await expect(page.locator("footer")).toContainText("not affiliated with ether.fi");
  await expect(page.locator("footer")).toContainText("Dinosaur Dog, LLC");
  await expect(page.locator(".logo")).toContainText("ethfi");
});

test("embed is frameable, nothing else is", async ({ request }) => {
  const e = await request.get("/embed/gas");
  expect(e.headers()["content-security-policy"]).toContain("frame-ancestors *");
  expect(e.headers()["x-frame-options"]).toBeUndefined();
});

test("home shows live data and verdict", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page.locator('#ro-block [data-live="block"]')).toHaveText(/\d{2},\d{3},\d{3}/);
  await expect(page.locator('.atis [data-live="atis-cond"]')).toHaveText("CAVU — GOOD TIME TO SEND");
  await expect(page.locator('[data-live="sendusd"]').first()).toHaveText(/\$/);
  await expect(page.locator("#costs")).toContainText("Send ETH");
  await expect(page.locator("#yrows")).toContainText("stETH");
});

test("home shows Data unavailable when APIs fail", async ({ page }) => {
  await mockApi(page, { down: true });
  await page.goto("/");
  await expect(page.locator('.atis [data-live="atis-cond"]')).toHaveText("DATA UNAVAILABLE");
  await expect(page.locator("#yrows")).toContainText("Data unavailable");
  await expect(page.locator("#live-state")).toHaveText("Data unavailable");
});

test("reduced motion: hero does not animate", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await mockApi(page);
  await page.goto("/");
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => (window as any).__heroAnimating)).toBe(false);
  await ctx.close();
});

test("checklist persists across reloads", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  for (let i = 0; i < 6; i++) await page.locator(`#step-${i}`).check();
  await expect(page.locator("#ptl")).toContainText("Bravo Zulu");
  await page.reload();
  await expect(page.locator("#pt")).toHaveText("6 / 6");
});

test("staking calculator updates", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page.locator("#yrows")).toContainText("0.0271 ETH");
  await page.fill("#amt", "10");
  await expect(page.locator("#yrows")).toContainText("0.2710 ETH");
});

test("yields table sorts by APY", async ({ page }) => {
  await mockApi(page);
  await page.goto("/yields");
  await expect(page.locator("#ybody tr").first()).toContainText("stETH");
  await page.click('button[data-sort="apy"]');
  await expect(page.locator("#ybody tr").first()).toContainText("ezETH");
  await expect(page.locator('th:has(button[data-sort="apy"])')).toHaveAttribute("aria-sort", "descending");
  await page.click('button[data-sort="apy"]');
  await expect(page.locator("#ybody tr").first()).toContainText("cbETH");
});

test("DeFi rates: tiles, filter, sort and borrowing check", async ({ page }) => {
  await mockApi(page);
  await page.goto("/rates");
  await expect(page.locator("#t-se")).toHaveText("3.3–3.8%");
  await expect(page.locator("#t-eb")).toHaveText("1.9%"); // a range this narrow shows as one number
  await expect(page.locator("#t-st")).toHaveText("2.7%");
  await expect(page.locator("#rbody tr").first()).toContainText("ETH");
  await expect(page.locator("#rbody")).toContainText("+0.50% in rewards");
  await expect(page.locator("#rbody")).toContainText("Savings rate");
  await page.click('.rfilter button[data-g="stable"]');
  await expect(page.locator("#rbody tr")).toHaveCount(3);
  await page.click('button[data-sort="earn"]');
  await expect(page.locator("#rbody tr").first()).toContainText("USDS");
  // Max LTV fills from Aave's live ETH market; 5 ETH at $3,185.40 with $5,000 borrowed.
  await expect(page.locator("#bc-ltv")).toHaveValue("81");
  await expect(page.locator("#bc-now")).toHaveText("31.4%");
  await expect(page.locator("#bc-px")).toHaveText(/\$1,23\d/);
  await expect(page.locator("#bc-drop")).toHaveText("61%");
  await page.fill("#bc-usd", "20000");
  await expect(page.locator("#bc-drop")).toHaveText("Over the limit");
});

test("rates widget embeds anywhere and shows ranges", async ({ page, request }) => {
  const e = await request.get("/embed/rates");
  expect(e.headers()["content-security-policy"]).toContain("frame-ancestors *");
  await mockApi(page);
  await page.goto("/embed/rates");
  await expect(page.locator("#se")).toHaveText("3.3–3.8%");
  await expect(page.locator("a.via")).toHaveAttribute("href", "https://ethfi.xyz/rates");
  await page.goto("/widget");
  await expect(page.locator("pre").nth(1)).toContainText("https://ethfi.xyz/embed/rates");
});

test("gas page costs", async ({ page }) => {
  await mockApi(page, { gwei: 10 });
  await page.goto("/gas");
  await expect(page.locator("#costs")).toContainText("$0.67"); // 21000 * 10 gwei * $3185.4
  await expect(page.locator('#gas [data-live="verdict-word"]')).toHaveText("Marginal.");
});

for (const [name, geo] of [["restricted", { restricted: true }], ["error", null]] as const) {
  test(`exchange links hidden when geo ${name}`, async ({ page }) => {
    await mockApi(page);
    await page.route("**/api/geo", (r) => (geo ? r.fulfill({ json: geo }) : r.fulfill({ status: 500, body: "x" })));
    await page.goto("/");
    await page.waitForTimeout(500);
    await expect(page.locator('a[href*="coinbase.com"]').first()).toBeHidden();
    await expect(page.locator('a[href*="ledger.com"]').first()).toBeVisible();
  });
}

test("exchange links shown when geo allows", async ({ page }) => {
  await mockApi(page);
  await page.route("**/api/geo", (r) => r.fulfill({ json: { restricted: false } }));
  await page.goto("/");
  await expect(page.locator('a[href*="coinbase.com"]').first()).toBeVisible();
});

test("exchange links hidden with JavaScript off", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator('a[href*="coinbase.com"]').first()).toBeHidden();
  await expect(page.locator("h1")).toContainText("plainly");
  await ctx.close();
});

test("partner links are marked sponsored", async ({ page }) => {
  await page.goto("/wallets");
  const rels = await page.locator('a[href*="ledger.com"], a[href*="trezor.io"]').evaluateAll((as) => as.map((a) => a.getAttribute("rel")));
  expect(rels.length).toBeGreaterThan(0);
  for (const r of rels) expect(r).toContain("sponsored");
  await expect(page.locator(".notice")).toContainText("commission");
});

test("about has exact EEA phrase", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("main")).toContainText("an early member of the Enterprise Ethereum Alliance (2017)");
});

test("guides list in order with review dates", async ({ page }) => {
  await page.goto("/guides");
  const n = readdirSync("src/content/guides").filter((f) => f.endsWith(".md")).length;
  await expect(page.locator(".guide-cards li")).toHaveCount(n);
  await expect(page.locator(".guide-cards li").first()).toContainText("Start here");
  await page.goto("/guides/hardware-wallet");
  await expect(page.locator(".meta")).toContainText("Last reviewed");
  await expect(page.locator(".notice")).toContainText("commission");
});

test("subscribe API: not configured locally", async ({ request }) => {
  const r = await request.post("/api/subscribe", { data: { email: "a@b.co" } });
  expect(r.status()).toBe(503);
  expect(await r.json()).toEqual({ ok: false, reason: "not-configured" });
  const bad = await request.post("/api/subscribe", { data: { email: "nope" } });
  expect(bad.status()).toBe(400);
});

for (const path of PAGES) {
  test(`no horizontal scroll at 360px, no console errors: ${path}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await mockApi(page);
    await page.goto(path);
    await page.waitForTimeout(400);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test("weather page shows placeholder without stored reports", async ({ page }) => {
  await page.goto("/weather");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator('[data-live-html="weather"]')).toBeVisible();
  await expect(page.locator('a[href="/feed/weather.xml"], a[href="/feed/weather"]').first()).toBeVisible();
});

test("glossary renders terms and feeds are valid XML", async ({ page, request }) => {
  await page.goto("/glossary");
  expect(await page.locator("dl.glx dt").count()).toBeGreaterThan(40);
  const feed = await request.get("/feed/guides.xml");
  expect(feed.status()).toBe(200);
  expect(await feed.text()).toContain("<rss");
});

test("converter is exact and the fee calculator uses gas × price", async ({ page }) => {
  await mockApi(page, { gwei: 1 });
  await page.goto("/convert");
  await page.fill('input[data-unit="eth"]', "0.000000000000000001");
  await expect(page.locator('input[data-unit="wei"]')).toHaveValue("1");
  await page.fill('input[data-unit="gwei"]', "2.5");
  await expect(page.locator('input[data-unit="eth"]')).toHaveValue("0.0000000025");
  await page.fill('input[data-unit="wei"]', "1.5");
  await expect(page.locator("#cv-msg")).toContainText("whole number");
  await page.fill("#fee-gwei", "10");
  await page.selectOption("#fee-action", "21000");
  await expect(page.locator("#fee-eth")).toHaveText("0.00021");
  await expect(page.locator("#fee-usd")).toHaveText(/\$0\.6[67]/); // 0.00021 × 3185.4
  await page.click("#fee-live");
  await expect(page.locator("#fee-gwei")).toHaveValue("1.05"); // base 1 + standard tip 0.05
});

test("subscribe API rejects cross-site and null origins without crashing", async ({ request }) => {
  for (const origin of ["null", "https://evil.example", "not a url"]) {
    const r = await request.post("/api/subscribe", { data: { email: "a@b.co" }, headers: { origin } });
    expect(r.status()).toBe(403);
  }
});

test("SEO basics: canonical without .html, valid JSON-LD, FAQ on key pages, llms.txt", async ({ page, request }) => {
  for (const [path, faq] of [["/gas", true], ["/convert", true], ["/staking-tokens", true], ["/yields", false]] as const) {
    await page.goto(path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toBe(`https://ethfi.xyz${path}`);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) || "{}");
    const types = ld["@graph"].map((n: any) => n["@type"]);
    expect(types.includes("FAQPage")).toBe(faq);
    if (faq) {
      const q = ld["@graph"].find((n: any) => n["@type"] === "FAQPage").mainEntity[0].name;
      await expect(page.getByRole("heading", { name: q })).toBeVisible(); // FAQ content must be visible too
    }
  }
  const llms = await request.get("/llms.txt");
  expect(await llms.text()).toContain("/staking-tokens");
});

test("staking explainer covers every token in the yields table", async ({ page }) => {
  await page.goto("/staking-tokens");
  for (const sym of ["steth", "reth", "cbeth", "weeth", "ezeth", "rseth"]) await expect(page.locator(`#${sym}`)).toBeVisible();
  await expect(page.locator("#cbeth")).toContainText("own Coinbase shares");
  await expect(page.locator("#weeth")).toContainText("not affiliated with ether.fi");
});

test("no clipped numbers or sideways scrolling on phone and desktop widths", async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/gas", "/staking-queue", "/yields", "/rates", "/convert", "/weather", "/wallets", "/staking-tokens"]) {
      await page.goto(path);
      const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        clipped: [...document.querySelectorAll<HTMLElement>(".ro .v, .side-stat")].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
      }));
      expect(r.sideways, `${path} at ${width}px scrolls sideways`).toBeLessThanOrEqual(0);
      expect(r.clipped, `${path} at ${width}px clips`).toEqual([]);
    }
  }
});

test("every content page offers a disclosed next step, with interests disclosed beside the links", async ({ page }) => {
  const guides = readdirSync("src/content/guides").map((f) => `/guides/${f.replace(/\.md$/, "")}`);
  for (const path of ["/gas", "/convert", "/weather", "/yields", "/staking-tokens", "/staking-queue", "/wallets", ...guides]) {
    await page.goto(path);
    const links = page.locator('a[rel~="sponsored"]');
    expect(await links.count(), `${path} has no partner link`).toBeGreaterThan(0);
    // Every partner link is labelled, and an investment in ZenLedger is disclosed wherever it is linked.
    for (const a of await links.all()) await expect(a.locator(".aff")).toHaveText("partner");
    if (await page.locator('a[rel~="sponsored"][href*="zenledger"]').count()) {
      await expect(page.locator("body")).toContainText("have invested in ZenLedger");
    }
  }
  await page.goto("/how-we-earn");
  await expect(page.locator("body")).toContainText("ZenLedger");
});

test("admin dashboard is private: sign-in shown, data refused, not indexed", async ({ page, request }) => {
  const res = await page.goto("/admin");
  expect(res!.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator("#login")).toBeVisible();
  expect((await request.get("/api/admin/data")).status()).toBe(401);
  expect((await request.get("/api/admin/export?table=visits")).status()).toBe(401);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/admin");
});

test("analytics beacon refuses other sites and never breaks the page", async ({ request }) => {
  expect((await request.post("/api/t", { data: "{}", headers: { origin: "https://evil.example" } })).status()).toBe(403);
  expect((await request.post("/api/t", { data: "not json" })).status()).toBeLessThan(500);
});
