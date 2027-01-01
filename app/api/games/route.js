import { rawgFetch, toCard } from "@/lib/rawg";
import { parseListParams } from "@/lib/validate";
import { withApi } from "@/lib/apiResponse";
import { expandAliases, matchScore, bestMatches } from "@/lib/fuzzy";
import { getTitleIndex } from "@/lib/titleIndex";

async function searchRawg(params, search) {
  const data = await rawgFetch("/games", { ...params, search }, { revalidate: 900 });
  return { count: data.count || 0, results: (data.results || []).map(toCard) };
}

// Room for one retry if an upstream service is slow (Vercel's default limit is 10 s).
export const maxDuration = 30;

// GET /api/games?page=1&page_size=21&search=&ordering=-rating&dates=
// With a search, short forms are expanded ("gta 5" -> "grand theft auto 5").
// If nothing matches, the closest known title is searched instead and returned
// as `corrected`. If results look weak, a `suggestion` is returned.
export const GET = withApi(async (request) => {
  const params = parseListParams(new URL(request.url).searchParams);

  if (!params.search) {
    const data = await rawgFetch("/games", params, { revalidate: 3600 });
    return { count: data.count || 0, results: (data.results || []).map(toCard) };
  }

  const { search, ...rest } = params;
  const expanded = expandAliases(search);
  const query = expanded || search;
  const first = await searchRawg(rest, query);

  // Only page 1 of a plain search is worth correcting.
  if (params.page !== 1 || params.dates) return first;

  const topScore = first.results.length ? matchScore(query, first.results[0].name) : 0;
  if (first.count > 0 && topScore >= 0.7) return first;

  const index = await getTitleIndex();
  const [closest] = bestMatches(query, index, { limit: 1, minScore: 0.6 });
  if (!closest) return first;

  if (first.count === 0) {
    const corrected = await searchRawg(rest, closest.name);
    return { ...corrected, corrected: closest.name };
  }

  const alreadyShown = first.results.some((g) => g.id === closest.id);
  return alreadyShown ? first : { ...first, suggestion: closest.name };
});
