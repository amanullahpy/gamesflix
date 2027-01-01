// Builds safe "where to buy" links for a game's official stores.
// RAWG's /games/{id}/stores gives a direct product URL for most stores. We keep
// it only if it's https and on that store's own domain; otherwise we fall back
// to a search on the store's site (hosts below are fixed, never taken from data).

const SEARCH = {
  steam: (q) => `https://store.steampowered.com/search/?term=${q}`,
  "epic-games": (q) => `https://store.epicgames.com/browse?q=${q}`,
  gog: (q) => `https://www.gog.com/en/games?query=${q}`,
  "playstation-store": (q) => `https://store.playstation.com/search/${q}`,
  "xbox-store": (q) => `https://www.xbox.com/search?q=${q}`,
  xbox360: (q) => `https://www.xbox.com/search?q=${q}`,
  nintendo: (q) => `https://www.nintendo.com/search/?q=${q}`,
  "apple-appstore": (q) => `https://www.apple.com/us/search/${q}?src=serp`,
  "google-play": (q) => `https://play.google.com/store/search?q=${q}&c=apps`,
  itch: (q) => `https://itch.io/search?q=${q}`,
};

function onDomain(url, domain) {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const base = String(domain || "").toLowerCase().replace(/^www\./, "");
    return u.protocol === "https:" && !!base && (host === base || host.endsWith(`.${base}`));
  } catch {
    return false;
  }
}

/**
 * @param {Array} stores   game.stores from RAWG's game detail
 * @param {Array} links    results from RAWG's /games/{id}/stores
 * @param {string} name    game name, for search fallbacks
 */
export function buildStoreLinks(stores = [], links = [], name = "") {
  const byStore = new Map(links.map((l) => [l.store_id, l.url]));
  const q = encodeURIComponent(name);
  return stores
    .map(({ store }) => {
      if (!store) return null;
      const direct = byStore.get(store.id);
      let url = direct && onDomain(direct, store.domain) ? direct : null;
      if (!url && SEARCH[store.slug]) url = SEARCH[store.slug](q);
      if (!url && store.domain && onDomain(`https://${store.domain}`, store.domain)) url = `https://${store.domain}`;
      return url ? { id: store.id, name: store.name, slug: store.slug, domain: store.domain, url } : null;
    })
    .filter(Boolean);
}
