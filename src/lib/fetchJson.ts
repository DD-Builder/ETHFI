import type { Fetch } from "./types";

/** Fetch JSON with a timeout. Throws on timeout, network error, or non-2xx. */
export async function fetchJson(
  fetchFn: Fetch,
  url: string,
  init: RequestInit = {},
  timeoutMs = 5000,
): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { ...init, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
