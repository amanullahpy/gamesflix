import { getNews, FEEDS } from "@/lib/news";
import { withApi } from "@/lib/apiResponse";
import { ValidationError } from "@/lib/validate";

const PAGE_SIZE = 10;
const MAX_PAGES = 10;

// Room for one retry if an upstream service is slow (Vercel's default limit is 10 s).
export const maxDuration = 30;

// GET /api/news?page=1&source=gamespot
// 10 stories a page, up to 10 pages, newest first. Feeds are cached for 30
// minutes, so visitors share the same fetches.
export const GET = withApi(
  async (request) => {
    const params = new URL(request.url).searchParams;
    const rawPage = params.get("page") || "1";
    if (!/^\d{1,2}$/.test(rawPage)) throw new ValidationError("page must be a number from 1 to 10.");
    const source = params.get("source") || "";
    if (source && !FEEDS.some((f) => f.id === source)) throw new ValidationError("Unknown news source.");

    const { items, sources } = await getNews();
    const filtered = (source ? items.filter((i) => i.sourceId === source) : items).slice(0, PAGE_SIZE * MAX_PAGES);
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const page = Math.min(Math.max(Number(rawPage), 1), totalPages);

    return {
      page,
      pageSize: PAGE_SIZE,
      totalPages,
      total: filtered.length,
      items: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      sources,
    };
  },
  { cdnSeconds: 900 }
);
