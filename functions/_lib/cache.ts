import type { Result } from "../../src/lib/types";

/**
 * Serve a Result from the edge cache, refreshing at most every `ttl` seconds.
 * Only "ok" results are cached, so a failing upstream is retried on the next request.
 */
export async function cached<T>(key: string, ttl: number, load: () => Promise<Result<T>>): Promise<Result<T>> {
  const cache = (globalThis as any).caches?.default as Cache | undefined;
  const req = new Request(`https://cache.ethfi.internal/${key}`);
  if (cache) {
    try {
      const hit = await cache.match(req);
      if (hit) return (await hit.json()) as Result<T>;
    } catch {
      /* ignore cache errors */
    }
  }
  const fresh = await load();
  // A last-known-good copy, used for up to 5 minutes if every source fails. It keeps its own
  // updatedAt, so the page honestly shows how old it is.
  const lastReq = new Request(`https://cache.ethfi.internal/${key}:last`);
  if (cache && fresh.status === "ok") {
    const put = (r: Request, maxAge: number) =>
      cache.put(r, new Response(JSON.stringify(fresh), {
        headers: { "content-type": "application/json", "cache-control": `public, max-age=${maxAge}` },
      }));
    try {
      await Promise.all([put(req, ttl), put(lastReq, Math.max(ttl, 300))]);
    } catch {
      /* ignore cache errors */
    }
  } else if (cache) {
    try {
      const last = await cache.match(lastReq);
      if (last) return (await last.json()) as Result<T>;
    } catch {
      /* ignore cache errors */
    }
  }
  return fresh;
}

export function json(body: unknown, cacheControl: string, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
      "x-content-type-options": "nosniff",
    },
  });
}
