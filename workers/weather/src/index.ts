/**
 * ethfi-weather: a small scheduled Worker.
 *  - every 15 minutes: sample gas + ETH price into KV; maybe send a gas-low alert
 *  - Mondays 13:07 UTC: write last week's "network weather" report; email + post per modes
 * The site reads the same KV namespace to show /weather.
 */
import { runSample, runWeekly, buildWeekly, type WeatherEnv } from "../../../src/lib/weatherJobs";
import { emailMarkdown, emailSubject, postText } from "../../../src/lib/weather";

interface Env extends WeatherEnv {
  ADMIN_TOKEN?: string;
}

/** Constant-time comparison (hash both sides so lengths match). */
async function tokenMatches(given: string, expected: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([given, expected].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))));
  return (crypto.subtle as any).timingSafeEqual(a, b);
}

const f: typeof fetch = (i, init) => fetch(i, init);

export default {
  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext) {
    const job = event.cron === "7 13 * * 1" ? runWeekly(env, f) : runSample(env, f);
    ctx.waitUntil(job.then((log) => console.log(JSON.stringify(log))).catch((e) => console.error("job failed", e)));
  },

  /** Owner-only preview: GET /preview with header "authorization: Bearer <ADMIN_TOKEN>". Never sends anything. */
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const auth = req.headers.get("authorization") ?? "";
    if (!env.ADMIN_TOKEN || !(await tokenMatches(auth, `Bearer ${env.ADMIN_TOKEN}`))) return new Response("Not found", { status: 404 });
    if (url.pathname === "/preview") {
      const r = await buildWeekly(env, f);
      if (!r) return new Response("Not enough samples yet. Reports need about a day of data from last week.\n", { status: 200 });
      const site = env.SITE_URL || "https://ethfi.xyz";
      return new Response(`SUBJECT: ${emailSubject(r)}\n\n${emailMarkdown(r, site)}\n\n---\nPOST (${postText(r, site).length} chars):\n${postText(r, site)}\n`, {
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};
