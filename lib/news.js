import "server-only";

// Game news from publishers' public RSS/Atom feeds. Feeds are made for other
// sites to show headlines, so no API key or account is needed. We show the
// headline, a short plain-text summary and the picture, and link to the
// publisher's own article.
export const FEEDS = [
  { id: "gamespot", name: "GameSpot", url: "https://www.gamespot.com/feeds/news" },
  { id: "pcgamer", name: "PC Gamer", url: "https://www.pcgamer.com/feeds.xml" },
  { id: "polygon", name: "Polygon", url: "https://www.polygon.com/rss/index.xml" },
  { id: "eurogamer", name: "Eurogamer", url: "https://www.eurogamer.net/feed" },
];

const REVALIDATE = 1800; // refresh each feed at most every 30 minutes
const MAX_ITEMS_PER_FEED = 40;

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", eacute: "é", copy: "©", trade: "™", reg: "®" };

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
    }
    return NAMED[code.toLowerCase()] ?? match;
  });
}

function unwrap(raw = "") {
  return raw.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
}

// Turn feed HTML into plain text: no tags, scripts or styles survive.
function toText(raw = "") {
  let html = unwrap(raw);
  html = decodeEntities(html); // some feeds escape their HTML once
  html = html.replace(/<(script|style|iframe)[\s\S]*?<\/\1\s*>/gi, " ").replace(/<[^>]*>/g, " ");
  return decodeEntities(html).replace(/\s+/g, " ").trim();
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
}

function attr(block, tagName, attrName, filter) {
  const re = new RegExp(`<${tagName}\\b([^>]*)/?>`, "gi");
  let m;
  while ((m = re.exec(block)) !== null) {
    if (filter && !filter(m[1])) continue;
    const a = m[1].match(new RegExp(`\\b${attrName}\\s*=\\s*["']([^"']+)["']`, "i"));
    if (a) return decodeEntities(a[1]);
  }
  return "";
}

// Only https links and images, so nothing can run script or downgrade.
function safeUrl(value) {
  if (!value) return null;
  try {
    const u = new URL(value.trim());
    if (u.protocol === "http:") u.protocol = "https:";
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function summarize(text, max = 220) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 120 ? cut.lastIndexOf(" ") : max).trim()}…`;
}

export function parseFeed(xml, source) {
  const isAtom = /<feed[\s>]/i.test(xml) && !/<rss[\s>]/i.test(xml);
  const blocks = xml.match(isAtom ? /<entry[\s>][\s\S]*?<\/entry>/gi : /<item[\s>][\s\S]*?<\/item>/gi) || [];

  return blocks.slice(0, MAX_ITEMS_PER_FEED).map((block) => {
    const title = toText(tag(block, "title"));
    const link = isAtom
      ? attr(block, "link", "href", (a) => !/rel\s*=\s*["'](?!alternate)/i.test(a))
      : toText(tag(block, "link")) || attr(block, "link", "href");
    const date = toText(tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "dc:date"));
    const rawSummary = tag(block, "description") || tag(block, "summary") || tag(block, "content");
    const body = `${rawSummary} ${tag(block, "content:encoded")} ${tag(block, "content")}`;
    const image =
      attr(block, "media:thumbnail", "url") ||
      attr(block, "media:content", "url", (a) => !/medium\s*=\s*["'](?!image)/i.test(a)) ||
      attr(block, "enclosure", "url", (a) => /type\s*=\s*["']image/i.test(a)) ||
      attr(decodeEntities(unwrap(body)), "img", "src");
    const time = Date.parse(date);

    return {
      title,
      url: safeUrl(link),
      summary: summarize(toText(rawSummary)),
      image: safeUrl(image),
      publishedAt: Number.isFinite(time) ? new Date(time).toISOString() : null,
      source: source.name,
      sourceId: source.id,
    };
  }).filter((item) => item.title && item.url);
}

async function loadFeed(source) {
  const res = await fetch(source.url, {
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8" },
  });
  if (!res.ok) throw new Error(`${source.name} returned ${res.status}`);
  return parseFeed(await res.text(), source);
}

// All feeds, newest first, duplicates removed. A feed that fails is skipped,
// so one publisher being down never empties the page.
export async function getNews() {
  const settled = await Promise.allSettled(FEEDS.map(loadFeed));
  const seen = new Set();
  const items = [];
  const sources = FEEDS.map((source, i) => ({ id: source.id, name: source.name, ok: settled[i].status === "fulfilled" }));

  settled.forEach((result) => {
    if (result.status !== "fulfilled") return;
    for (const item of result.value) {
      const key = item.url.replace(/[?#].*$/, "");
      if (!seen.has(key)) {
        seen.add(key);
        items.push(item);
      }
    }
  });

  items.sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));
  return { items, sources };
}
