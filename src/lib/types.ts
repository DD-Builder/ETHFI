export type Fetch = typeof fetch;

export type Result<T> =
  | { status: "ok"; data: T; source: string; updatedAt: string }
  | { status: "unavailable"; source: string };

export const ok = <T>(data: T, source: string, now = new Date()): Result<T> => ({
  status: "ok",
  data,
  source,
  updatedAt: now.toISOString(),
});

export const unavailable = <T>(source: string): Result<T> => ({ status: "unavailable", source });
