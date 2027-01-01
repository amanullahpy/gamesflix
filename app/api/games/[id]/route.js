import { rawgFetch } from "@/lib/rawg";
import { parseGameId } from "@/lib/validate";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { withApi } from "@/lib/apiResponse";

// GET /api/games/:id  (numeric id or slug)
// Game details rarely change, so they are cached for a day.
export const GET = withApi(
  async (_request, { params }) => {
    const id = parseGameId(params.id);
    const game = await rawgFetch(`/games/${encodeURIComponent(id)}`, {}, { revalidate: 86400 });
    // eslint-disable-next-line no-unused-vars
    const { description_raw, ...rest } = game;
    return { ...rest, description: sanitizeHtml(game.description) };
  },
  { cdnSeconds: 3600 }
);
