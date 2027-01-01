// Server-only helpers for talking to the RAWG API.
// The API key is read from the RAWG_API_KEY environment variable and never
// reaches the browser: pages call our own /api routes instead of RAWG.
import "server-only";

const RAWG_BASE = "https://api.rawg.io/api";

export class RawgError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Fetch a RAWG endpoint with Next.js data caching.
 * `revalidate` is in seconds: identical requests inside that window are
 * served from the cache and cost no RAWG quota.
 *
 * RAWG is sometimes slow on a first, uncached request (game details most of
 * all), so each attempt gets `timeoutMs` and a slow or failed attempt is
 * retried `retries` times before we give up. 404s are never retried.
 */
export async function rawgFetch(path, params = {}, { revalidate = 3600, timeoutMs = 10000, retries = 1 } = {}) {
  const key = process.env.RAWG_API_KEY;
  if (!key) {
    throw new RawgError("The server is missing the RAWG_API_KEY setting.", 500);
  }

  const url = new URL(`${RAWG_BASE}${path}`);
  url.searchParams.set("key", key);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(name, String(value));
    }
  }

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await sleep(400);
    let res;
    try {
      res = await fetch(url, {
        next: { revalidate },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      lastError = new RawgError("The games service didn't answer in time. Please try again.", 504);
      console.warn(`[rawg] ${path} timed out after ${timeoutMs} ms (attempt ${attempt + 1})`);
      continue;
    }

    if (res.status === 404) throw new RawgError("Game not found.", 404);
    if (res.ok) return res.json();

    lastError = new RawgError("The games service returned an error.", 502);
    console.warn(`[rawg] ${path} returned ${res.status} (attempt ${attempt + 1})`);
    // A bad key or a used-up quota won't fix itself on a retry.
    if (res.status === 401 || res.status === 403) break;
  }
  throw lastError;
}

// Keep only the fields the game cards use, so responses stay small.
export function toCard(game) {
  return {
    id: game.id,
    slug: game.slug,
    name: game.name,
    background_image: game.background_image,
    rating: game.rating,
    ratings_count: game.ratings_count,
    metacritic: game.metacritic,
    released: game.released,
    genres: (game.genres || []).map((g) => ({ id: g.id, name: g.name })),
  };
}
