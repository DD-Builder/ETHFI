import { describe, expect, it } from "vitest";
import { parseUa } from "../../src/lib/analytics/ua";
import { classify } from "../../src/lib/analytics/channel";
import { persona } from "../../src/lib/analytics/persona";
import { cleanPath, skip } from "../../functions/_lib/analytics";
import { safeEqual } from "../../functions/_lib/admin";

describe("user agent", () => {
  it("labels common browsers and devices", () => {
    expect(parseUa("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1")).toMatchObject({ browser: "Safari", os: "iOS", device: "mobile", bot: false });
    expect(parseUa("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0")).toMatchObject({ browser: "Edge", os: "Windows", device: "desktop" });
    expect(parseUa("Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/131.0 Safari/537.36")).toMatchObject({ os: "Android", device: "tablet" });
  });
  it("flags bots and empty agents", () => {
    expect(parseUa("Mozilla/5.0 (compatible; Googlebot/2.1)").bot).toBe(true);
    expect(parseUa("curl/8.0").bot).toBe(true);
    expect(parseUa("").bot).toBe(true);
  });
});

describe("traffic source", () => {
  it("sorts referrers into channels and keeps no query string", () => {
    expect(classify("https://www.google.com/search?q=eth+gas", "ethfi.xyz")).toMatchObject({ channel: "search", source: "Google", refHost: "google.com", refPath: "/search" });
    expect(classify("https://chatgpt.com/", "ethfi.xyz").channel).toBe("ai");
    expect(classify("https://www.reddit.com/r/ethereum/comments/abc/title/?utm=x", "ethfi.xyz")).toMatchObject({ channel: "social", source: "Reddit", refPath: "/r/ethereum" });
    expect(classify("", "ethfi.xyz")).toMatchObject({ channel: "direct" });
    expect(classify("https://ethfi.xyz/gas", "ethfi.xyz").channel).toBe("internal");
    expect(classify("https://someblog.example/post", "ethfi.xyz")).toMatchObject({ channel: "referral", source: "someblog.example" });
  });
  it("uses UTM tags", () => {
    expect(classify("", "ethfi.xyz", { source: "buttondown", medium: "email" }).channel).toBe("email");
    expect(classify("", "ethfi.xyz", { source: "reddit" })).toMatchObject({ channel: "social", source: "Reddit" });
    expect(classify("", "ethfi.xyz", { source: "x", medium: "cpc" }).channel).toBe("paid");
  });
});

describe("reader type", () => {
  it("infers from pages and partner clicks", () => {
    expect(persona(["/gas"], [], 3000)).toBe("Skimmer");
    expect(persona(["/guides/crypto-taxes-us"], ["koinly"], 60000)).toBe("Tax filer");
    expect(persona(["/", "/wallets"], ["ledger"], 60000)).toBe("Protector");
    expect(persona(["/yields", "/staking-tokens", "/staking-queue"], [], 90000)).toBe("Staker");
    expect(persona(["/gas", "/convert"], [], 40000)).toBe("Fee watcher");
  });
});

describe("collection rules", () => {
  it("cleans paths and rejects junk", () => {
    expect(cleanPath("/gas.html?x=1#y")).toBe("/gas");
    expect(cleanPath("/guides/start-here/")).toBe("/guides/start-here");
    expect(cleanPath("/")).toBe("/");
    expect(cleanPath("https://evil.example/")).toBeNull();
    expect(cleanPath("/<script>")).toBeNull();
  });
  it("skips GPC, the owner and bots", () => {
    const ua = { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15" };
    expect(skip(new Request("https://ethfi.xyz/api/t", { headers: ua }))).toBeNull();
    expect(skip(new Request("https://ethfi.xyz/api/t", { headers: { ...ua, "sec-gpc": "1" } }))).toBe("gpc");
    expect(skip(new Request("https://ethfi.xyz/api/t", { headers: { ...ua, cookie: "ethfi_admin=1.abc" } }))).toBe("admin");
    expect(skip(new Request("https://ethfi.xyz/api/t", { headers: { "user-agent": "Googlebot" } }))).toBe("bot");
  });
  it("compares passwords safely", async () => {
    expect(await safeEqual("correct horse battery", "correct horse battery")).toBe(true);
    expect(await safeEqual("correct horse battery", "correct horse batterx")).toBe(false);
  });
});
