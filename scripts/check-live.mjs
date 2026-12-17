#!/usr/bin/env node
// Post-deploy smoke check. Usage: node scripts/check-live.mjs [https://ethfi.xyz]
// Read-only: it only sends GET requests. Exit code 1 if any check fails.
const BASE = (process.argv[2] || "https://ethfi.xyz").replace(/\/$/, "");
let failed = 0;
const report = (ok, name, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

async function get(path) {
  const res = await fetch(BASE + path, { redirect: "manual", headers: { "user-agent": "ethfi-check-live" } });
  const text = await res.text();
  return { res, text };
}

async function apiCheck(path, test) {
  try {
    const { res, text } = await get(path);
    const body = JSON.parse(text);
    if (res.status !== 200) return report(false, path, `HTTP ${res.status}`);
    if (body.status === "unavailable") return report(false, path, path === "/api/weather" ? "WEATHER KV not bound to the Pages project yet" : `upstream unavailable (${body.source})`);
    const why = test(body);
    report(!why, path, why || "");
  } catch (e) {
    report(false, path, String(e.message || e));
  }
}

// Data endpoints: upstream formats were never reachable from the build sandbox, so these are the real test.
await apiCheck("/api/chain", (b) => (b.data?.blockNumber > 0 ? "" : "no block number"));
await apiCheck("/api/price", (b) => (b.data?.usd > 0 ? "" : "no ETH price"));
await apiCheck("/api/yields", (b) => (Array.isArray(b.data) && b.data.length ? "" : "no pools matched"));
await apiCheck("/api/rates", (b) => (Array.isArray(b.data) && b.data.length >= 3 ? "" : "too few markets"));
await apiCheck("/api/geo", (b) => (typeof b.restricted === "boolean" ? "" : "missing restricted flag"));
await apiCheck("/api/weather", (b) => (Array.isArray(b.reports) ? "" : "unexpected shape"));

// Security headers on the home page.
try {
  const { res, text } = await get("/");
  const h = (k) => res.headers.get(k) || "";
  report(res.status === 200, "GET /", `HTTP ${res.status}`);
  report(h("content-security-policy").includes("frame-ancestors 'self'"), "CSP present");
  report(/max-age=\d{7,}/.test(h("strict-transport-security")), "HSTS present");
  report(h("x-content-type-options") === "nosniff", "nosniff");
  report(!/set-cookie/i.test([...res.headers.keys()].join(",")), "no cookies set");
  report(text.includes("Dinosaur Dog, LLC"), "footer operator line");
} catch (e) {
  report(false, "GET /", String(e.message || e));
}

// The embed must be frameable; everything else must not be.
try {
  const { res } = await get("/embed/gas");
  report(!(res.headers.get("content-security-policy") || "").includes("frame-ancestors 'self'"), "/embed/gas frameable");
} catch (e) {
  report(false, "/embed/gas", String(e.message || e));
}

// Discovery files.
for (const [path, needle] of [
  ["/sitemap.xml", "<urlset"],
  ["/robots.txt", "Sitemap:"],
  ["/feed/guides.xml", "<rss"],
  ["/feed/weather", "<rss"],
  ["/og.png", ""],
]) {
  try {
    const { res, text } = await get(path);
    report(res.status === 200 && (!needle || text.includes(needle)), path, `HTTP ${res.status}`);
  } catch (e) {
    report(false, path, String(e.message || e));
  }
}

// http → https redirect (Cloudflare "Always Use HTTPS").
try {
  const res = await fetch(BASE.replace(/^https:/, "http:") + "/", { redirect: "manual" });
  report([301, 308].includes(res.status), "http redirects to https", `HTTP ${res.status}`);
} catch (e) {
  report(false, "http redirect", String(e.message || e));
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
