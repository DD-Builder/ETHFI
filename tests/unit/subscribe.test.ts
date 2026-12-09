import { describe, it, expect, vi } from "vitest";
import { subscribe, validEmail, BUTTONDOWN_URL } from "../../src/lib/subscribe";

const resp = (status: number, body = "{}") => vi.fn(async () => new Response(body, { status })) as any;

describe("subscribe", () => {
  it("validates email", () => {
    expect(validEmail("a@b.co")).toBe(true);
    expect(validEmail("nope")).toBe(false);
    expect(validEmail("a@b")).toBe(false);
    expect(validEmail(42)).toBe(false);
  });
  it("rejects bad email before calling upstream", async () => {
    const f = resp(201);
    expect(await subscribe({ email: "bad" }, "k", f)).toEqual({ ok: false, reason: "invalid-email" });
    expect(f).not.toHaveBeenCalled();
  });
  it("reports not-configured without a key", async () => {
    expect(await subscribe({ email: "a@b.co" }, undefined, resp(201))).toEqual({ ok: false, reason: "not-configured" });
  });
  it("silently accepts honeypot hits", async () => {
    const f = resp(201);
    expect(await subscribe({ email: "a@b.co", honeypot: "x" }, "k", f)).toEqual({ ok: true });
    expect(f).not.toHaveBeenCalled();
  });
  it("posts to Buttondown with the token", async () => {
    const f = resp(201);
    expect(await subscribe({ email: " a@b.co " }, "secret", f)).toEqual({ ok: true });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe(BUTTONDOWN_URL);
    expect(init.headers.authorization).toBe("Token secret");
    expect(JSON.parse(init.body).email_address).toBe("a@b.co");
  });
  it("treats duplicates as success", async () => {
    expect(await subscribe({ email: "a@b.co" }, "k", resp(400, '{"detail":"already subscribed"}'))).toEqual({ ok: true });
  });
  it("maps server errors to upstream", async () => {
    expect(await subscribe({ email: "a@b.co" }, "k", resp(500))).toEqual({ ok: false, reason: "upstream" });
  });
});
