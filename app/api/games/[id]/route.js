import { rawgFetch } from "@/lib/rawg";
import { parseGameId } from "@/lib/validate";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { withApi } from "@/lib/apiResponse";
import { buildStoreLinks } from "@/lib/storeLinks";

// GET /api/games/:id  (numeric id or slug)
// Game details rarely change, so they are cached for a day.
export const GET = withApi(
  async (_request, { params }) => {
    const id = parseGameId(params.id);
    const game = await rawgFetch(`/games/${encodeURIComponent(id)}`, {}, { revalidate: 86400 });
    // Direct store pages; if this call fails we still show store search links.
    const storeLinks = await rawgFetch(`/games/${game.id}/stores`, {}, { revalidate: 86400 })
      .then((d) => d.results || [])
      .catch(() => []);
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
