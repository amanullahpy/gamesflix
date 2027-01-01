// Turns RAWG's free-text system requirements into labelled rows.
//
// RAWG copies the text from store pages, so it arrives in a few shapes:
//   "Minimum:\nOS: Windows 10\nProcessor: Intel i5\nMemory: 8 GB RAM"
//   "Minimum:OS: Windows 7Processor: Intel Core 2 DuoMemory: 2 GB RAM"
//   "Requires a 64-bit processor and operating system"
// Anything we can't label is kept as a note, so no text is ever lost.

const FIELDS = [
  { key: "os", label: "OS", match: ["os", "operating system", "system", "os *"] },
  { key: "cpu", label: "Processor", match: ["processor", "cpu", "processors"] },
  { key: "memory", label: "Memory", match: ["memory", "ram", "system memory"] },
  { key: "gpu", label: "Graphics", match: ["graphics", "video card", "video", "gpu", "graphics card"] },
  { key: "directx", label: "DirectX", match: ["directx", "direct x"] },
  { key: "storage", label: "Storage", match: ["storage", "hard drive", "hard disk space", "hard disk", "disk space", "hdd", "free disk space"] },
  { key: "network", label: "Network", match: ["network", "internet", "internet connection"] },
  { key: "sound", label: "Sound", match: ["sound card", "sound", "audio"] },
  { key: "vr", label: "VR", match: ["vr support", "vr", "headset"] },
  { key: "notes", label: "Notes", match: ["additional notes", "additional", "notes", "other requirements", "other", "peripherals", "partner"] },
];

const LOOKUP = new Map();
for (const f of FIELDS) for (const m of f.match) LOOKUP.set(m, f);

// Longest first, so "Hard Disk Space" wins over "Hard Disk".
const LABEL_WORDS = [...LOOKUP.keys()]
  .filter((k) => !k.includes("*"))
  .sort((a, b) => b.length - a.length)
  .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"));

// A known label followed by a colon, even when glued to the previous value
// ("SP1Processor:"). Scanning left to right with the longest labels first means
// "Additional Notes:" is found before "Notes:".
const LABEL_RE = new RegExp(`(?:${LABEL_WORDS.join("|")})\\s*\\*?\\s*:`, "gi");

function splitGluedLabels(t) {
  return t.replace(LABEL_RE, (match, offset, str) => {
    if (offset === 0 || str[offset - 1] === "\n") return match;
    // "macOS:" is a value, not a new "OS:" row.
    if (/^os\b/i.test(match) && /[A-Za-z]/.test(str[offset - 1])) return match;
    return `\n${match}`;
  });
}

function stripHtml(s) {
  return s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|ul|ol)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function parseRequirements(text) {
  if (!text || typeof text !== "string") return { rows: [], notes: [] };

  let t = stripHtml(text).replace(/\r/g, "");
  t = t.replace(/^\s*(minimum|recommended)\s*(requirements)?\s*:?\s*/i, "");
  t = splitGluedLabels(t);

  const rows = [];
  const notes = [];
  const seen = new Set();

  for (const raw of t.split("\n")) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const m = line.match(/^([A-Za-z][A-Za-z .\-/*]{0,30}?)\s*:\s*(.+)$/);
    const field = m && LOOKUP.get(m[1].toLowerCase().replace(/\*/g, "").trim());
    if (field && m[2].trim()) {
      const value = m[2].trim();
      if (seen.has(field.key)) {
        const prev = rows.find((r) => r.key === field.key);
        prev.value = `${prev.value}; ${value}`;
      } else {
        seen.add(field.key);
        rows.push({ key: field.key, label: field.label, value });
      }
    } else {
      notes.push(line);
    }
  }

  // Keep a stable order, with notes last.
  const order = FIELDS.map((f) => f.key);
  rows.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  return { rows, notes };
}

// Pulls the first "N GB" out of a value, for the at-a-glance chips.
export function firstSize(value) {
  const m = value && value.match(/(\d+(?:[.,]\d+)?)\s*(GB|MB|TB)/i);
  return m ? `${m[1].replace(",", ".")} ${m[2].toUpperCase()}` : null;
}

// Builds a side-by-side list for one platform.
export function compareRequirements(requirements = {}) {
  const min = parseRequirements(requirements.minimum);
  const rec = parseRequirements(requirements.recommended);
  const keys = [];
  for (const r of [...min.rows, ...rec.rows]) if (!keys.includes(r.key)) keys.push(r.key);
  const order = FIELDS.map((f) => f.key);
  keys.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const rows = keys.map((key) => ({
    key,
    label: FIELDS.find((f) => f.key === key).label,
    minimum: min.rows.find((r) => r.key === key)?.value || null,
    recommended: rec.rows.find((r) => r.key === key)?.value || null,
  }));
  return {
    rows,
    minNotes: min.notes,
    recNotes: rec.notes,
    hasMinimum: Boolean(requirements.minimum),
    hasRecommended: Boolean(requirements.recommended),
  };
}
