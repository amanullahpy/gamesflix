import { rawgFetch } from "@/lib/rawg";
import { parseGameId } from "@/lib/validate";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { withApi } from "@/lib/apiResponse";
import { buildStoreLinks } from "@/lib/storeLinks";

// Give slow RAWG answers room: two 12 s attempts fit well inside this.
// (Vercel's default limit for a function is 10 s.)
export const maxDuration = 30;

const DAY = 86400;

// Store page links are a nice extra: they get a short time limit, no retry,
// and never make the page fail.
function loadStoreLinks(gameId) {
  return rawgFetch(`/games/${gameId}/stores`, {}, { revalidate: DAY, timeoutMs: 5000, retries: 0 })
    .then((d) => d.results || [])
    .catch(() => []);
}

// GET /api/games/:id  (numeric id or slug)
// Game details rarely change, so they are cached for a day.
export const GET = withApi(
  async (_request, { params }) => {
    const id = parseGameId(params.id);
    const isNumeric = /^\d+$/.test(id);

    // With a numeric id both requests can run at the same time.
    const storesEarly = isNumeric ? loadStoreLinks(id) : null;
    let game = await rawgFetch(`/games/${encodeURIComponent(id)}`, {}, { revalidate: DAY, timeoutMs: 12000, retries: 1 });

    // RAWG answers an old slug with a pointer to the new one.
    if (game?.redirect && game.slug && game.slug !== id) {
      game = await rawgFetch(`/games/${encodeURIComponent(game.slug)}`, {}, { revalidate: DAY, timeoutMs: 12000, retries: 1 });
    }

    const storeLinks = await (storesEarly || loadStoreLinks(game.id));
    // eslint-disable-next-line no-unused-vars
    const { description_raw, ...rest } = game;
    return {
      ...rest,
      description: sanitizeHtml(game.description),
      store_links: buildStoreLinks(game.stores, storeLinks, game.name),
    };
  },
  { cdnSeconds: 3600 }
);
