/**
 * Fixed-size sliding-window rate limiter kept in process memory.
 * shortcut: state is per server instance and resets on cold start; on multi-instance
 * hosting with heavy abuse, swap for a shared store (e.g. Upstash Redis / Vercel KV).
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();

  return function check(key: string, now = Date.now()): { ok: boolean; retryAfterSec: number } {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

    if (recent.length >= limit) {
      hits.set(key, recent);
      return { ok: false, retryAfterSec: Math.ceil((recent[0]! + windowMs - now) / 1000) };
    }

    recent.push(now);
    hits.set(key, recent);

    // Bound memory: drop the oldest keys when too many distinct clients are tracked.
    if (hits.size > maxKeys) {
      const excess = hits.size - maxKeys;
      let i = 0;
      for (const k of hits.keys()) {
        if (i++ >= excess) break;
        hits.delete(k);
      }
    }
    return { ok: true, retryAfterSec: 0 };
  };
}
