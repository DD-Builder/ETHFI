import { subscribe } from "../../src/lib/subscribe";
import { json } from "../_lib/cache";

interface Env {
  BUTTONDOWN_API_KEY?: string;
}

const STATUS = { "invalid-email": 400, "not-configured": 503, upstream: 502 } as const;

/** No Origin header (non-browser clients) is allowed; "null" or another site's origin is not. */
function sameOrigin(origin: string | null, url: string): boolean {
  if (origin === null) return true;
  try {
    return new URL(origin).host === new URL(url).host;
  } catch {
    return false;
  }
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  // Same-origin form posts only.
  if (!sameOrigin(request.headers.get("origin"), request.url)) {
    return json({ ok: false, reason: "forbidden" }, "no-store", 403);
  }
  let email: unknown, honeypot: unknown;
  const type = request.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) {
      ({ email, website: honeypot } = (await request.json()) as any);
    } else {
      const form = await request.formData();
      email = form.get("email");
      honeypot = form.get("website");
    }
  } catch {
    return json({ ok: false, reason: "invalid-email" }, "no-store", 400);
  }
  const r = await subscribe({ email, honeypot }, env.BUTTONDOWN_API_KEY, (i, init) => fetch(i, init));
  return json(r, "no-store", r.ok ? 200 : STATUS[r.reason]);
};

export const onRequestGet: PagesFunction<Env> = async ({ env }) =>
  json({ configured: Boolean(env.BUTTONDOWN_API_KEY) }, "public, max-age=300");
