// A small in-memory rate limiter (fixed window per client IP).
// It needs no paid service. On serverless hosting each running instance keeps
// its own counts, so this stops bursts and scripts hammering one instance; it
// is not a global quota. The data cache in lib/rawg.js is what keeps RAWG
// usage low, because cached answers never reach RAWG at all.

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 60; // per IP per minute
const MAX_TRACKED = 5_000; // cap memory use

const hits = new Map();

export function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export function rateLimit(request) {
  const now = Date.now();
  const ip = clientIp(request);
  let entry = hits.get(ip);

  if (!entry || now - entry.start >= WINDOW_MS) {
    if (hits.size >= MAX_TRACKED) {
      for (const [key, value] of hits) {
        if (now - value.start >= WINDOW_MS) hits.delete(key);
      }
      if (hits.size >= MAX_TRACKED) hits.clear();
    }
    entry = { start: now, count: 0 };
    hits.set(ip, entry);
  }

  entry.count += 1;
  const remaining = Math.max(0, MAX_REQUESTS - entry.count);
  const retryAfter = Math.ceil((entry.start + WINDOW_MS - now) / 1000);
  return { ok: entry.count <= MAX_REQUESTS, remaining, retryAfter };
}
