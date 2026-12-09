import type { Fetch } from "./types";

export const BUTTONDOWN_URL = "https://api.buttondown.com/v1/subscribers";
export const TAGS = ["weather", "gas-alerts"];

export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "invalid-email" | "not-configured" | "upstream" };

const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]+\.[a-z]{2,}$/i;

export function validEmail(email: unknown): email is string {
  return typeof email === "string" && email.length <= 254 && EMAIL.test(email.trim());
}

/**
 * Add an email to the Buttondown list. Double opt-in is configured in Buttondown itself,
 * so the reader always gets a confirmation email before anything else.
 * `honeypot` is a hidden form field: if a bot fills it we pretend success and do nothing.
 */
export async function subscribe(
  input: { email: unknown; honeypot?: unknown },
  apiKey: string | undefined,
  fetchFn: Fetch,
): Promise<SubscribeResult> {
  if (input.honeypot) return { ok: true };
  if (!validEmail(input.email)) return { ok: false, reason: "invalid-email" };
  if (!apiKey) return { ok: false, reason: "not-configured" };
  try {
    const res = await fetchFn(BUTTONDOWN_URL, {
      method: "POST",
      headers: { authorization: `Token ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ email_address: input.email.trim(), tags: TAGS }),
    });
    if (res.ok) return { ok: true };
    const text = (await res.text()).toLowerCase();
    // Already on the list: answer the same as success so we never reveal who is subscribed.
    if (res.status < 500 && /already|exists|duplicate/.test(text)) return { ok: true };
    if (res.status < 500 && /email/.test(text)) return { ok: false, reason: "invalid-email" };
    return { ok: false, reason: "upstream" };
  } catch {
    return { ok: false, reason: "upstream" };
  }
}
