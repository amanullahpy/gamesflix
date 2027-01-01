// Allow-list HTML sanitizer for RAWG game descriptions.
// Only a few formatting tags survive, always without attributes, and all other
// text is escaped. No dependency needed, and nothing can run script.

const ALLOWED = new Set(["p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "h3", "h4"]);
const VOID = new Set(["br"]);

function escapeText(text) {
  return text.replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function sanitizeHtml(input) {
  if (!input || typeof input !== "string") return "";

  // Remove whole blocks whose contents must never be shown.
  const html = input.replace(/<(script|style|iframe|object|embed|noscript|template)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  const tagPattern = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^<>]*>/g;
  let out = "";
  let last = 0;
  let match;

  while ((match = tagPattern.exec(html)) !== null) {
    out += escapeText(html.slice(last, match.index));
    const tag = match[1].toLowerCase();
    const closing = match[0].startsWith("</");
    if (ALLOWED.has(tag)) {
      if (VOID.has(tag)) out += closing ? "" : "<br>";
      else out += closing ? `</${tag}>` : `<${tag}>`;
    }
    last = tagPattern.lastIndex;
  }
  out += escapeText(html.slice(last));
  return out;
}
