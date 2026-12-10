#!/usr/bin/env node
// Tell IndexNow search engines (Bing, Yandex, Seznam, Naver...) about the site's pages after a deploy.
// The key is public by design: it only proves we control ethfi.xyz. Usage: node scripts/indexnow.mjs [dist/sitemap.xml]
import { readFileSync } from "node:fs";
const KEY = "e96564d423daabddcfc165b2a05a7af3";
const HOST = "ethfi.xyz";
const xml = readFileSync(process.argv[2] || "dist/sitemap.xml", "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs, HTTP ${res.status}`);
if (res.status >= 400 && res.status !== 429) process.exit(1);
