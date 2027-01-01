import "server-only";
import { rawgFetch, toCard } from "./rawg";

const PAGES = 10; // 10 x 40 = the 400 most-added games
const PAGE_SIZE = 40;
const REVALIDATE = 21600; // same window as /api/games/popular, so pages 1-4 are shared

// A list of well-known game titles used to correct typos and power search
// suggestions. Built from cached RAWG pages, so it costs at most 10 RAWG calls
// every 6 hours, however many people search.
export async function getTitleIndex() {
  const pages = await Promise.all(
    Array.from({ length: PAGES }, (_, i) =>
      rawgFetch("/games", { page: i + 1, page_size: PAGE_SIZE, ordering: "-added" }, { revalidate: REVALIDATE }).catch(
        () => ({ results: [] })
      )
    )
  );
  const seen = new Set();
  const index = [];
  for (const page of pages) {
    for (const game of page.results || []) {
      if (!seen.has(game.id)) {
        seen.add(game.id);
        index.push(toCard(game));
      }
    }
  }
  return index;
}
