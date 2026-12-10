/** Admin sign-in: one password from the ADMIN_PASSWORD secret, a signed HttpOnly cookie, and a login throttle. */
import { sha256 } from "./analytics";

export interface AdminEnv {
  DB?: D1Database;
  ADMIN_PASSWORD?: string;
}

const COOKIE = "ethfi_admin";
const TTL = 12 * 3600;

async function hmac(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`ethfi-admin|${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Length-independent comparison of two strings via their hashes. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([sha256(`cmp|${a}`), sha256(`cmp|${b}`)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}

export const configured = (env: AdminEnv) => typeof env.ADMIN_PASSWORD === "string" && env.ADMIN_PASSWORD.length >= 12;

export async function makeCookie(env: AdminEnv, now = Date.now()): Promise<string> {
  const exp = Math.floor(now / 1000) + TTL;
  const v = `${exp}.${await hmac(env.ADMIN_PASSWORD!, String(exp))}`;
  return `${COOKIE}=${v}; Path=/; Max-Age=${TTL}; HttpOnly; Secure; SameSite=Strict`;
}
export const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export async function isAdmin(req: Request, env: AdminEnv, now = Date.now()): Promise<boolean> {
  if (!configured(env)) return false;
  const m = (req.headers.get("cookie") ?? "").match(/(?:^|;\s*)ethfi_admin=(\d+)\.([0-9a-f]{64})/);
  if (!m) return false;
  if (Number(m[1]) < now / 1000) return false;
  return safeEqual(m[2], await hmac(env.ADMIN_PASSWORD!, m[1]));
}

/** At most `max` attempts per key per window; returns false when over the limit. */
export async function throttle(db: D1Database | undefined, key: string, max: number, windowMs: number, now = Date.now()): Promise<boolean> {
  if (!db) return true;
  const row = await db.prepare("SELECT n, until FROM throttle WHERE k = ?").bind(key).first<{ n: number; until: number }>();
  if (!row || row.until < now) {
    await db.prepare("INSERT OR REPLACE INTO throttle (k, n, until) VALUES (?, 1, ?)").bind(key, now + windowMs).run();
    return true;
  }
  if (row.n >= max) return false;
  await db.prepare("UPDATE throttle SET n = n + 1 WHERE k = ?").bind(key).run();
  return true;
}
