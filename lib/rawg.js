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

/**
 * Fetch a RAWG endpoint with Next.js data caching.
 * `revalidate` is in seconds: identical requests inside that window are
 * served from the cache and cost no RAWG quota.
 */
export async function rawgFetch(path, params = {}, { revalidate = 3600 } = {}) {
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

  let res;
  try {
    res = await fetch(url, {
      next: { revalidate },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new RawgError("The games service didn't answer in time.", 504);
  }

  if (res.status === 404) throw new RawgError("Game not found.", 404);
  if (!res.ok) throw new RawgError("The games service returned an error.", 502);
  return res.json();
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
