import "server-only";
// Upstash Redis REST when configured; in-memory fallback for development
// (per-instance only — production must configure Upstash).
const buckets = new Map<string, { count: number; resetAt: number }>();
export async function checkRateLimit(key: string, limit: number, windowSeconds: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(windowSeconds), "NX"]]),
      });
      const data = (await res.json()) as { result?: number }[];
      const count = data[0]?.result ?? 0;
      return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
    } catch {
      if (process.env.NODE_ENV === "production") return { allowed: false, remaining: 0 };
    }
  }
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: limit - 1 };
  }
  bucket.count += 1;
  return { allowed: bucket.count <= limit, remaining: Math.max(0, limit - bucket.count) };
}
