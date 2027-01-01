// Browser-side helper for our own /api routes.
// - Same request twice at once -> one network call (in-flight dedupe).
// - Repeat within 5 minutes (going back, switching tabs) -> served from memory.
// - Pass an AbortSignal to cancel a request that is no longer needed.

const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 100;
const cache = new Map(); // url -> { time, data }
const inflight = new Map(); // url -> Promise

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function buildUrl(path, params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
}

export function getCached(path, params) {
  const hit = cache.get(buildUrl(path, params));
  return hit && Date.now() - hit.time < TTL_MS ? hit.data : undefined;
}

export async function apiGet(path, params, { signal } = {}) {
  const url = buildUrl(path, params);
  const cached = getCached(path, params);
  if (cached) return cached;

  let promise = inflight.get(url);
  if (!promise) {
    promise = fetch(url, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new ApiError(body.error || "Something went wrong.", res.status);
        if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value);
        cache.set(url, { time: Date.now(), data: body });
        return body;
      })
      .finally(() => inflight.delete(url));
    inflight.set(url, promise);
  }

  if (!signal) return promise;
  // Let the caller stop waiting without cancelling a request others may share.
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}
