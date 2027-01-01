import { withApi } from "@/lib/apiResponse";
import { cleanSearch } from "@/lib/validate";
import { expandAliases, bestMatches } from "@/lib/fuzzy";
import { getTitleIndex } from "@/lib/titleIndex";

// Room for one retry if an upstream service is slow (Vercel's default limit is 10 s).
export const maxDuration = 30;

// GET /api/games/suggest?q=witchr
// Type-ahead suggestions from the cached title index. Makes no RAWG call
// once the index is cached, so typing doesn't cost API quota.
export const GET = withApi(
  async (request) => {
    const q = cleanSearch(new URL(request.url).searchParams.get("q"));
    if (q.length < 2) return { results: [] };
    const index = await getTitleIndex();
    const results = bestMatches(expandAliases(q) || q, index, { limit: 6, minScore: 0.55 }).map((g) => ({
      id: g.id,
      name: g.name,
      background_image: g.background_image,
      released: g.released,
    }));
    return { results };
  },
  { cdnSeconds: 3600 }
);
