/**
 * Delivery of the weekly email (Buttondown) and social post (Bluesky).
 * Both are switched by mode settings so nothing goes out until the owner turns it on.
 */
import type { Fetch } from "./types";

export type EmailMode = "off" | "draft" | "send";
export type SocialMode = "off" | "send";

export const parseEmailMode = (v: unknown): EmailMode => (v === "draft" || v === "send" ? v : "off");
export const parseSocialMode = (v: unknown): SocialMode => (v === "send" ? "send" : "off");

export const BUTTONDOWN_EMAILS = "https://api.buttondown.com/v1/emails";

/**
 * Create an email in Buttondown. "draft" leaves it in the dashboard for the owner to review
 * and send; "send" sends it to the whole list straight away.
 * NOTE: verify the status values against Buttondown's API docs after the first run.
 */
export async function buttondownEmail(
  apiKey: string,
  email: { subject: string; body: string },
  mode: Exclude<EmailMode, "off">,
  fetchFn: Fetch,
): Promise<{ ok: boolean; status: number; detail?: string }> {
  const res = await fetchFn(BUTTONDOWN_EMAILS, {
    method: "POST",
    headers: { authorization: `Token ${apiKey}`, "content-type": "application/json" },
    body: JSON.stringify({ subject: email.subject, body: email.body, status: mode === "send" ? "about_to_send" : "draft" }),
  });
  return { ok: res.ok, status: res.status, detail: res.ok ? undefined : (await res.text()).slice(0, 300) };
}

export const BSKY = "https://bsky.social/xrpc";

/** UTF-8 byte offsets of the first URL-like token, for a Bluesky link facet. */
export function linkFacet(text: string): { index: { byteStart: number; byteEnd: number }; features: { $type: string; uri: string }[] }[] {
  const m = text.match(/(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}\/[^\s]*/i);
  if (!m || m.index === undefined) return [];
  const enc = new TextEncoder();
  const byteStart = enc.encode(text.slice(0, m.index)).length;
  const byteEnd = byteStart + enc.encode(m[0]).length;
  const uri = m[0].startsWith("http") ? m[0] : `https://${m[0]}`;
  return [{ index: { byteStart, byteEnd }, features: [{ $type: "app.bsky.richtext.facet#link", uri }] }];
}

/** Post to Bluesky with an app password (never the account password). */
export async function blueskyPost(
  handle: string,
  appPassword: string,
  text: string,
  fetchFn: Fetch,
  now = new Date(),
): Promise<{ ok: boolean; status: number; detail?: string }> {
  const s = await fetchFn(`${BSKY}/com.atproto.server.createSession`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ identifier: handle, password: appPassword }),
  });
  if (!s.ok) return { ok: false, status: s.status, detail: "login failed" };
  const { accessJwt, did } = (await s.json()) as { accessJwt: string; did: string };
  const r = await fetchFn(`${BSKY}/com.atproto.repo.createRecord`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${accessJwt}` },
    body: JSON.stringify({
      repo: did,
      collection: "app.bsky.feed.post",
      record: { $type: "app.bsky.feed.post", text, createdAt: now.toISOString(), facets: linkFacet(text), langs: ["en"] },
    }),
  });
  return { ok: r.ok, status: r.status, detail: r.ok ? undefined : (await r.text()).slice(0, 300) };
}
