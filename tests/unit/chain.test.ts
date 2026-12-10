import { describe, it, expect, beforeEach } from "vitest";
import { getChain, RPCS, resetPreferred } from "../../src/lib/chain";
import { fakeFetch, rpcOk } from "./helpers";

describe("getChain", () => {
  beforeEach(() => resetPreferred());
  it("parses hex fields from the primary RPC", async () => {
    const r = await getChain(fakeFetch(rpcOk));
    expect(r.status).toBe("ok");
    if (r.status !== "ok") return;
    expect(r.source).toBe(RPCS[0].name);
    expect(r.data.blockNumber).toBe(16);
    expect(r.data.baseFeeGwei).toBeCloseTo(10);
    expect(r.data.gasUsedRatio).toBeCloseTo(0.25);
    expect(r.data.txCount).toBe(3);
    expect(r.data.priorityGwei).toEqual({ slow: 1, standard: 2, fast: 3 });
  });

  it("falls back when the primary fails", async () => {
    const r = await getChain(
      fakeFetch((url, body) => (url === RPCS[0].url ? new Response("nope", { status: 502 }) : rpcOk(url, body))),
    );
    expect(r.status).toBe("ok");
    expect(r.source).toBe(RPCS[1].name);
  });

  it("is unavailable when every provider fails", async () => {
    const r = await getChain(fakeFetch(() => new Response("x", { status: 500 })));
    expect(r).toEqual({ status: "unavailable", source: "Public Ethereum RPC" });
  });

  it("is unavailable on malformed data", async () => {
    const r = await getChain(fakeFetch(() => ({ result: { number: "banana" } })));
    expect(r.status).toBe("unavailable");
  });

  it("is unavailable on non-JSON", async () => {
    const r = await getChain(fakeFetch(() => new Response("<html>", { status: 200 })));
    expect(r.status).toBe("unavailable");
  });
});

describe("provider preference", () => {
  beforeEach(() => resetPreferred());
  it("tries the provider that last worked first, and sends a user agent", async () => {
    const calls: string[] = [];
    let ua = "";
    const f = (async (input: any, init?: RequestInit) => {
      const url = String(input); calls.push(url); ua = (init?.headers as any)["user-agent"];
      if (url === RPCS[0].url) return new Response("blocked", { status: 403 });
      const body = JSON.parse(String(init!.body));
      return new Response(JSON.stringify(rpcOk(url, body)));
    }) as typeof fetch;
    expect((await getChain(f)).source).toBe(RPCS[1].name);
    calls.length = 0;
    expect((await getChain(f)).source).toBe(RPCS[1].name);
    expect(calls.every((u) => u === RPCS[1].url)).toBe(true);
    expect(ua).toContain("ethfi.xyz");
  });
});
