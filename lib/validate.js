// Input validation for the /api routes. Anything outside these rules is
// rejected with a 400 before a single RAWG call is made.

const ORDERINGS = new Set([
  "-rating",
  "-released",
  "-added",
  "-metacritic",
  "name",
  "-popularity",
]);

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

function intInRange(raw, { name, min, max, fallback }) {
  if (raw === null || raw === undefined || raw === "") return fallback;
  if (!/^\d{1,6}$/.test(raw)) throw new ValidationError(`${name} must be a whole number.`);
  const n = Number(raw);
  if (n < min || n > max) throw new ValidationError(`${name} must be between ${min} and ${max}.`);
  return n;
}

export function cleanSearch(raw) {
  if (!raw) return "";
  // Drop control characters, collapse spaces, cap the length.
  const text = raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (text.length > 80) throw new ValidationError("Search must be 80 characters or fewer.");
  return text;
}

export function parseListParams(searchParams) {
  // With a search and no explicit order, RAWG sorts by relevance.
  const search = cleanSearch(searchParams.get("search"));
  const ordering = searchParams.get("ordering") || (search ? undefined : "-rating");
  if (ordering && !ORDERINGS.has(ordering)) throw new ValidationError("Unknown sort order.");

  const dates = searchParams.get("dates") || "";
  if (dates && !/^\d{4}-\d{2}-\d{2},\d{4}-\d{2}-\d{2}$/.test(dates)) {
    throw new ValidationError("dates must look like 2024-01-01,2024-12-31.");
  }

  return {
    page: intInRange(searchParams.get("page"), { name: "page", min: 1, max: 500, fallback: 1 }),
    page_size: intInRange(searchParams.get("page_size"), { name: "page_size", min: 1, max: 40, fallback: 21 }),
    search,
    ordering,
    dates: dates || undefined,
  };
}

// RAWG accepts a numeric id or a slug such as "grand-theft-auto-v".
export function parseGameId(raw) {
  const id = String(raw || "").toLowerCase();
  if (!/^(\d{1,9}|[a-z0-9][a-z0-9-]{0,119})$/.test(id)) {
    throw new ValidationError("That isn't a valid game id.");
  }
  return id;
}
