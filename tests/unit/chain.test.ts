import { describe, it, expect } from "vitest";
import { getChain, RPCS } from "../../src/lib/chain";
import { fakeFetch, rpcOk } from "./helpers";

describe("getChain", () => {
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
