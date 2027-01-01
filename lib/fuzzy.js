// Spelling-tolerant matching for game titles. No dependency.

// Common short forms people type for well-known series.
const ALIASES = {
  gta: "grand theft auto",
  cod: "call of duty",
  rdr: "red dead redemption",
  rdr2: "red dead redemption 2",
  csgo: "counter-strike global offensive",
  cs2: "counter-strike 2",
  cs: "counter-strike",
  lol: "league of legends",
  pubg: "playerunknown's battlegrounds",
  ac: "assassin's creed",
  nfs: "need for speed",
  gow: "god of war",
  tlou: "the last of us",
  botw: "breath of the wild",
  totk: "tears of the kingdom",
  re: "resident evil",
  mk: "mortal kombat",
  ff: "final fantasy",
  wow: "world of warcraft",
  r6: "rainbow six siege",
  bg3: "baldur's gate 3",
  eldenring: "elden ring",
  gtav: "grand theft auto v",
  gta5: "grand theft auto v",
};

const ROMAN = { ii: "2", iii: "3", iv: "4", v: "5", vi: "6", vii: "7", viii: "8", ix: "9", x: "10" };

export function normalize(text) {
  const base = String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // accents
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/([a-z])(\d)/g, "$1 $2") // "gta5" -> "gta 5"
    .replace(/\s+/g, " ")
    .trim();
  // Treat "V" and "5" the same, so "skyrim 5" finds "Skyrim V".
  return base
    .split(" ")
    .map((word) => ROMAN[word] || word)
    .join(" ");
}

// Expand known short forms, for the whole query or word by word.
// Returns the query unchanged when no short form is found.
export function expandAliases(query) {
  const text = String(query || "").trim();
  const compact = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (ALIASES[compact]) return ALIASES[compact];
  let changed = false;
  const words = text.split(/\s+/).map((word) => {
    const alias = ALIASES[word.toLowerCase()];
    if (alias) changed = true;
    return alias || word;
  });
  return changed ? words.join(" ") : text;
}

// Damerau-Levenshtein (optimal string alignment) distance.
export function editDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d = Array.from({ length: rows }, (_, i) => {
    const row = new Array(cols).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j < cols; j++) d[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

// How many typos we forgive for a word of this length.
function allowedTypos(length) {
  if (length <= 2) return 0;
  if (length === 3) return 1;
  if (length <= 5) return 1;
  if (length <= 8) return 2;
  return 3;
}

// Score 0..1: how well the query words match the title words.
// Every query word must match some title word exactly, as a prefix, or within
// the allowed number of typos.
export function matchScore(query, title) {
  const qWords = normalize(query).split(" ").filter(Boolean);
  const tWords = normalize(title).split(" ").filter(Boolean);
  if (!qWords.length || !tWords.length) return 0;

  let total = 0;
  for (const q of qWords) {
    let best = 0;
    for (const t of tWords) {
      if (t === q) best = Math.max(best, 1);
      else if (q.length >= 2 && t.startsWith(q)) best = Math.max(best, 0.9);
      else {
        const dist = editDistance(q, t.slice(0, Math.max(q.length, t.length)));
        if (dist <= allowedTypos(Math.max(q.length, t.length))) {
          best = Math.max(best, 0.85 - dist * 0.08);
        }
      }
    }
    if (best === 0) return 0;
    total += best;
  }
  // Prefer titles without many extra words.
  const coverage = qWords.length / Math.max(qWords.length, tWords.length);
  return (total / qWords.length) * (0.8 + 0.2 * coverage);
}

export function bestMatches(query, titles, { limit = 5, minScore = 0.6 } = {}) {
  return titles
    .map((item) => ({ item, score: matchScore(query, item.name) }))
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((m) => m.item);
}
