/** Build a fake fetch from a handler that gets (url, parsed body). */
export function fakeFetch(handler: (url: string, body: any) => unknown | Promise<unknown>) {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    const out = await handler(url, body);
    if (out instanceof Response) return out;
    return new Response(JSON.stringify(out), { status: 200, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
}

export const BLOCK = {
  number: "0x10",
  baseFeePerGas: "0x2540be400", // 10 gwei
  gasUsed: "0x7270e0", // 7.5M
  gasLimit: "0x1c9c380", // 30M
  timestamp: "0x6553f100",
  transactions: ["0xa", "0xb", "0xc"],
};
export const HIST = {
  reward: [
    ["0x3b9aca00", "0x77359400", "0xb2d05e00"], // 1, 2, 3 gwei
    ["0x3b9aca00", "0x77359400", "0xb2d05e00"],
  ],
};
export function rpcOk(url: string, body: any) {
  if (body.method === "eth_getBlockByNumber") return { jsonrpc: "2.0", id: 1, result: BLOCK };
  if (body.method === "eth_feeHistory") return { jsonrpc: "2.0", id: 1, result: HIST };
  throw new Error("unexpected " + body.method);
}
