/** Turns a User-Agent string into coarse labels. The raw string is never stored. */
export interface UaInfo { browser: string; os: string; device: "mobile" | "tablet" | "desktop"; bot: boolean }

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|gtmetrix|monitor|uptime|python-requests|curl|wget|httpclient|axios|node-fetch|go-http|java\/|okhttp|scrapy|phantom|puppeteer|playwright|selenium|chatgpt-user|gptbot|claudebot|perplexity|bytespider|petalbot|ahrefs|semrush|mj12|dotbot/i;

export function parseUa(ua: string | null | undefined): UaInfo {
  const s = ua ?? "";
  const bot = !s || BOT.test(s);
  const os =
    /Windows NT/.test(s) ? "Windows" :
    /iPhone|iPad|iPod/.test(s) ? "iOS" :
    /Mac OS X|Macintosh/.test(s) ? "macOS" :
    /Android/.test(s) ? "Android" :
    /CrOS/.test(s) ? "ChromeOS" :
    /Linux/.test(s) ? "Linux" : "Other";
  const browser =
    /Edg(e|A|iOS)?\//.test(s) ? "Edge" :
    /OPR\/|Opera/.test(s) ? "Opera" :
    /SamsungBrowser/.test(s) ? "Samsung Internet" :
    /Brave/.test(s) ? "Brave" :
    /Firefox|FxiOS/.test(s) ? "Firefox" :
    /CriOS|Chrome\//.test(s) ? "Chrome" :
    /Safari\//.test(s) ? "Safari" : "Other";
  const device: UaInfo["device"] =
    /iPad|Tablet/.test(s) || (/Android/.test(s) && !/Mobile/.test(s)) ? "tablet" :
    /Mobi|iPhone|iPod|Android/.test(s) ? "mobile" : "desktop";
  return { browser, os, device, bot };
}
