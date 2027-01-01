import { rawgFetch, toCard } from "@/lib/rawg";
import { withApi } from "@/lib/apiResponse";

const TOTAL = 150;
const PAGE_SIZE = 40; // RAWG's maximum page size

// Room for one retry if an upstream service is slow (Vercel's default limit is 10 s).
export const maxDuration = 30;

// GET /api/games/popular
// The 4 RAWG calls run in parallel on the server and are cached for 6 hours,
// so visitors share one result instead of each making 5 calls.
export const GET = withApi(
  async () => {
    const pages = Math.ceil(TOTAL / PAGE_SIZE);
    const responses = await Promise.all(
      Array.from({ length: pages }, (_, i) =>
        rawgFetch("/games", { page: i + 1, page_size: PAGE_SIZE, ordering: "-added" }, { revalidate: 21600 })
      )
    );
    const seen = new Set();
    const results = [];
    for (const res of responses) {
      for (const game of res.results || []) {
        if (!seen.has(game.id)) {
          seen.add(game.id);
          results.push(toCard(game));
        }
      }
    }
    return { results: results.slice(0, TOTAL) };
  },
  { cdnSeconds: 3600 }
);
