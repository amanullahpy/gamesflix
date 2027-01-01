import { rawgFetch, toCard } from "@/lib/rawg";
import { parseListParams } from "@/lib/validate";
import { withApi } from "@/lib/apiResponse";

// GET /api/games?page=1&page_size=21&search=&ordering=-rating&dates=
export const GET = withApi(async (request) => {
  const params = parseListParams(new URL(request.url).searchParams);
  // Searches change more often than the plain lists, so cache them for less time.
  const revalidate = params.search ? 900 : 3600;
  const data = await rawgFetch("/games", params, { revalidate });
  return {
    count: data.count || 0,
    results: (data.results || []).map(toCard),
  };
});
