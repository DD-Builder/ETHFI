/** Where a visit came from, from its referrer and UTM tags. */
export type Channel = "direct" | "search" | "ai" | "social" | "email" | "paid" | "referral" | "internal";

const SEARCH: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)search\.yahoo\.com$|(^|\.)yahoo\.com$/, "Yahoo"], [/(^|\.)search\.brave\.com$/, "Brave Search"],
  [/(^|\.)ecosia\.org$/, "Ecosia"], [/(^|\.)yandex\./, "Yandex"], [/(^|\.)baidu\.com$/, "Baidu"],
  [/(^|\.)kagi\.com$/, "Kagi"], [/(^|\.)startpage\.com$/, "Startpage"], [/(^|\.)qwant\.com$/, "Qwant"], [/(^|\.)naver\.com$/, "Naver"],
];
const AI: [RegExp, string][] = [
  [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/, "ChatGPT"], [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)claude\.ai$/, "Claude"], [/(^|\.)gemini\.google\.com$/, "Gemini"], [/(^|\.)copilot\.microsoft\.com$/, "Copilot"],
  [/(^|\.)you\.com$/, "You.com"], [/(^|\.)phind\.com$/, "Phind"], [/(^|\.)chat\.deepseek\.com$/, "DeepSeek"], [/(^|\.)grok\.com$/, "Grok"],
];
const SOCIAL: [RegExp, string][] = [
  [/(^|\.)reddit\.com$|(^|\.)redd\.it$/, "Reddit"], [/(^|\.)x\.com$|(^|\.)twitter\.com$|^t\.co$/, "X"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$|^l\.facebook\.com$/, "Facebook"], [/(^|\.)linkedin\.com$|^lnkd\.in$/, "LinkedIn"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"], [/(^|\.)warpcast\.com$|(^|\.)farcaster\.xyz$/, "Farcaster"],
  [/(^|\.)bsky\.app$/, "Bluesky"], [/(^|\.)threads\.net$/, "Threads"], [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"], [/(^|\.)t\.me$|(^|\.)telegram\.org$/, "Telegram"], [/(^|\.)discord\.com$/, "Discord"],
  [/(^|\.)news\.ycombinator\.com$/, "Hacker News"], [/(^|\.)mastodon\./, "Mastodon"], [/(^|\.)quora\.com$/, "Quora"],
];
const MAIL = /(^|\.)mail\.|(^|\.)outlook\.|buttondown|substack\.com$/;

export interface Source { channel: Channel; source: string; refHost: string; refPath: string }

/** refHost/refPath keep at most the first two path segments and never the query string. */
export function classify(referrer: string | null | undefined, siteHost: string, utm: { source?: string; medium?: string } = {}): Source {
  let refHost = "", refPath = "";
  try {
    if (referrer) {
      const u = new URL(referrer);
      refHost = u.hostname.replace(/^www\./, "").toLowerCase();
      refPath = "/" + u.pathname.split("/").filter(Boolean).slice(0, 2).join("/");
    }
  } catch { /* ignore */ }
  const medium = (utm.medium ?? "").toLowerCase();
  const usrc = (utm.source ?? "").trim().slice(0, 60);
  if (refHost && refHost === siteHost.replace(/^www\./, "")) return { channel: "internal", source: "ethfi", refHost, refPath };
  if (/^(cpc|ppc|paid|paidsearch|paid_social|display|cpm)$/.test(medium)) return { channel: "paid", source: usrc || refHost || "Paid", refHost, refPath };
  if (medium === "email" || medium === "newsletter") return { channel: "email", source: usrc || "Email", refHost, refPath };
  for (const [re, name] of AI) if (re.test(refHost) || name.toLowerCase() === usrc.toLowerCase()) return { channel: "ai", source: name, refHost, refPath };
  if (/^(chatgpt\.com|openai)$/i.test(usrc)) return { channel: "ai", source: "ChatGPT", refHost, refPath };
  for (const [re, name] of SEARCH) if (re.test(refHost)) return { channel: "search", source: name, refHost, refPath };
  for (const [re, name] of SOCIAL) if (re.test(refHost) || name.toLowerCase() === usrc.toLowerCase()) return { channel: "social", source: name, refHost, refPath };
  if (refHost && MAIL.test(refHost)) return { channel: "email", source: refHost, refHost, refPath };
  if (usrc) return { channel: refHost ? "referral" : "direct", source: usrc, refHost, refPath };
  if (refHost) return { channel: "referral", source: refHost, refHost, refPath };
  return { channel: "direct", source: "Direct", refHost, refPath };
}
