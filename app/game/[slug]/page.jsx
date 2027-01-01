"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/client/api";
import { mailtoLink } from "@/lib/client/mailto";
import GameImage from "../../components/GameImage";
import EmptyState from "../../components/EmptyState";
import { GameDetailSkeleton } from "../../components/Skeletons";
import SystemRequirements from "../../components/game/SystemRequirements";
import {
  FaArrowLeft, FaStar, FaStore, FaReddit, FaTwitch, FaYoutube, FaTrophy, FaWindows, FaApple,
  FaLinux, FaPlaystation, FaXbox, FaAndroid, FaGlobe, FaTruck, FaExternalLinkAlt, FaShareAlt,
  FaCheck, FaClock, FaChevronDown, FaDesktop, FaMobileAlt,
} from "react-icons/fa";
import { BsNintendoSwitch } from "react-icons/bs";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "specs", label: "System specs" },
  { id: "ratings", label: "Ratings" },
  { id: "buy", label: "Where to buy" },
  { id: "community", label: "Community" },
];

const PLATFORM_ICONS = {
  pc: FaWindows,
  playstation: FaPlaystation,
  xbox: FaXbox,
  nintendo: BsNintendoSwitch,
  mac: FaApple,
  linux: FaLinux,
  android: FaAndroid,
  ios: FaMobileAlt,
  web: FaGlobe,
};

const RATING_STYLE = {
  exceptional: { bar: "bg-success", label: "Exceptional" },
  recommended: { bar: "bg-success/60", label: "Recommended" },
  meh: { bar: "bg-warning", label: "Meh" },
  skip: { bar: "bg-danger", label: "Skip" },
};

const STATUS_LABELS = [
  ["owned", "Own it"],
  ["playing", "Playing"],
  ["beaten", "Finished"],
  ["toplay", "Want to play"],
  ["dropped", "Dropped"],
  ["yet", "Not started"],
];

function metaTone(score) {
  if (score >= 75) return "text-success";
  if (score >= 50) return "text-warning";
  return "text-danger";
}

function metaStyle(score) {
  if (score >= 75) return "text-success border-success/50 bg-success/10";
  if (score >= 50) return "text-warning border-warning/50 bg-warning/10";
  return "text-danger border-danger/50 bg-danger/10";
}

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function compact(n) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n || 0);
}

// Only pass on https links, and only to the site they claim to be.
function safeUrl(url, hostEnds) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    if (hostEnds && !hostEnds.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`))) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function Stars({ value }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <FaStar key={i} className={value >= i - 0.25 ? "text-warning" : "text-ink-600"} />
      ))}
    </span>
  );
}

function SectionCard({ id, title, subtitle, children, delay = 0 }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="card p-5 sm:p-6 scroll-mt-32 motion-safe:animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-5">
        <h2 id={`${id}-heading`} className="text-xl sm:text-2xl font-bold text-white">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-ink-400">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

// Long descriptions start folded so the page doesn't open on a wall of text.
function Description({ html }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [tall, setTall] = useState(false);

  useEffect(() => {
    if (ref.current) setTall(ref.current.scrollHeight > 320);
  }, [html]);

  return (
    <div>
      <div
        ref={ref}
        className={`relative text-ink-200 text-[15px] leading-7 max-w-none [&_p]:mb-4 [&_h3]:text-white [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_h4]:text-white [&_h4]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 ${
          tall && !open ? "max-h-[300px] overflow-hidden" : ""
        }`}
      >
        <div dangerouslySetInnerHTML={{ __html: html || "<p>No description available.</p>" }} />
        {tall && !open && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-900 to-transparent" />
        )}
      </div>
      {tall && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-2 inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-accent hover:text-accent-hover"
        >
          {open ? "Show less" : "Read more"}
          <FaChevronDown className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Facts({ game }) {
  const website = safeUrl(game.website);
  const items = [
    ["Released", formatDate(game.released) || (game.tba ? "To be announced" : null)],
    ["Developer", game.developers?.map((d) => d.name).join(", ")],
    ["Publisher", game.publishers?.map((p) => p.name).join(", ")],
    ["Genres", game.genres?.map((g) => g.name).join(", ")],
    ["Platforms", game.platforms?.map((p) => p.platform.name).join(", ")],
    ["Age rating", game.esrb_rating?.name],
  ].filter(([, v]) => v);

  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-6 pt-6 border-t border-ink-800">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs uppercase tracking-wider text-ink-500">{label}</dt>
          <dd className="mt-1 text-sm text-ink-100">{value}</dd>
        </div>
      ))}
      {website && (
        <div className="min-w-0">
          <dt className="text-xs uppercase tracking-wider text-ink-500">Website</dt>
          <dd className="mt-1 text-sm">
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover hover:underline underline-offset-2 break-all"
            >
              {hostOf(website)} <FaExternalLinkAlt className="text-[10px] shrink-0" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </dd>
        </div>
      )}
    </dl>
  );
}

function Tags({ tags = [] }) {
  const [all, setAll] = useState(false);
  const english = tags.filter((t) => t.language === "eng" || !t.language);
  if (!english.length) return null;
  const shown = all ? english : english.slice(0, 12);
  return (
    <div className="mt-6 pt-6 border-t border-ink-800">
      <h3 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Tags</h3>
      <div className="flex flex-wrap gap-2">
        {shown.map((t) => (
          <span key={t.id} className="px-2.5 py-1 rounded-md bg-ink-800 text-ink-200 text-xs">
            {t.name}
          </span>
        ))}
        {english.length > 12 && (
          <button
            type="button"
            onClick={() => setAll((v) => !v)}
            className="px-2.5 py-1 rounded-md border border-ink-700 text-ink-300 hover:text-white text-xs"
          >
            {all ? "Show fewer" : `+${english.length - 12} more`}
          </button>
        )}
      </div>
    </div>
  );
}

function Ratings({ game }) {
  const ratings = (game.ratings || []).slice().sort((a, b) => b.id - a.id);
  const total = ratings.reduce((n, r) => n + r.count, 0);
  return (
    <div className="grid gap-6 md:grid-cols-[auto,1fr] md:items-center">
      <div className="flex md:flex-col items-center md:items-start gap-4 md:gap-1 md:pr-6 md:border-r md:border-ink-800">
        <div className="text-5xl font-display font-bold text-white tabular-nums">
          {game.rating ? game.rating.toFixed(1) : "–"}
        </div>
        <div>
          <Stars value={game.rating || 0} />
          <p className="text-xs text-ink-400 mt-1">{compact(game.ratings_count)} player ratings on RAWG</p>
        </div>
      </div>

      {total > 0 ? (
        <div>
          <div className="flex h-3 rounded-full overflow-hidden bg-ink-800 gap-px" aria-hidden="true">
            {ratings.map((r) => (
              <div key={r.id} className={RATING_STYLE[r.title]?.bar || "bg-ink-500"} style={{ width: `${r.percent}%` }} />
            ))}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {ratings.map((r) => (
              <li key={r.id} className="flex items-center gap-2 text-sm">
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${RATING_STYLE[r.title]?.bar || "bg-ink-500"}`} aria-hidden="true" />
                <span className="text-ink-200">{RATING_STYLE[r.title]?.label || r.title}</span>
                <span className="ml-auto text-ink-400 tabular-nums">{Math.round(r.percent)}%</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-ink-400">No player ratings yet. Check back after more people have played it.</p>
      )}

      {game.metacritic_platforms?.length > 0 && (
        <div className="md:col-span-2 pt-5 border-t border-ink-800">
          <h3 className="text-xs uppercase tracking-wider text-ink-500 mb-3">Metacritic by platform</h3>
          <div className="flex flex-wrap gap-2">
            {game.metacritic_platforms.map((mp) => {
              const url = safeUrl(mp.url, ["metacritic.com"]);
              const inner = (
                <>
                  <span className="text-ink-200">{mp.platform.name}</span>
                  <span className={`px-1.5 py-0.5 rounded border text-xs font-bold tabular-nums ${metaStyle(mp.metascore)}`}>
                    {mp.metascore}
                  </span>
                </>
              );
              const cls = "inline-flex items-center gap-2 min-h-[40px] px-3 rounded-lg bg-ink-850 border border-ink-800 text-sm";
              return url ? (
                <a
                  key={mp.platform.platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cls} hover:border-ink-600 transition-colors`}
                >
                  {inner}
                </a>
              ) : (
                <span key={mp.platform.platform} className={cls}>
                  {inner}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Community({ game }) {
  const reddit = safeUrl(game.reddit_url, ["reddit.com"]);
  const channels = [
    { name: "Reddit", count: game.reddit_count, unit: "posts", Icon: FaReddit, url: reddit },
    { name: "Twitch", count: game.twitch_count, unit: "streams", Icon: FaTwitch },
    { name: "YouTube", count: game.youtube_count, unit: "videos", Icon: FaYoutube },
  ];
  const status = game.added_by_status || {};
  const statusTotal = STATUS_LABELS.reduce((n, [k]) => n + (status[k] || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {channels.map(({ name, count, unit, Icon, url }) => {
          const body = (
            <>
              <Icon className="text-xl text-ink-300" aria-hidden="true" />
              <div className="mt-2 text-lg font-semibold text-white tabular-nums">{compact(count)}</div>
              <div className="text-xs text-ink-400">
                {name} {unit}
              </div>
            </>
          );
          return url ? (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-ink-850 border border-ink-800 hover:border-ink-600 p-3 sm:p-4 transition-colors"
            >
              {body}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <div key={name} className="rounded-lg bg-ink-850 border border-ink-800 p-3 sm:p-4">
              {body}
            </div>
          );
        })}
      </div>

      {statusTotal > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-wider text-ink-500 mb-3">
            What {compact(game.added)} RAWG players say about it
          </h3>
          <ul className="space-y-2.5">
            {STATUS_LABELS.filter(([k]) => status[k]).map(([k, label]) => {
              const pct = Math.round((status[k] / statusTotal) * 100);
              return (
                <li key={k} className="grid grid-cols-[6.5rem,1fr,3rem] sm:grid-cols-[7.5rem,1fr,3rem] items-center gap-3 text-sm">
                  <span className="text-ink-300">{label}</span>
                  <span className="h-2 rounded-full bg-ink-800 overflow-hidden" aria-hidden="true">
                    <span className="block h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="text-right text-ink-400 tabular-nums">{pct}%</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function BuyLinks({ game }) {
  return (
    <div className="space-y-3">
      {game.store_links?.length ? (
        game.store_links.map((s, i) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${i === 0 ? "btn-primary" : "btn-secondary"} w-full !justify-between`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <FaStore aria-hidden="true" className="shrink-0" />
              <span className="truncate">{s.name}</span>
            </span>
            <FaExternalLinkAlt className="text-xs shrink-0" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ))
      ) : (
        <p className="text-sm text-ink-300">No stores are listed for this game on RAWG yet.</p>
      )}
      <p className="text-xs text-ink-500">Links open the official store pages. Each store sets its own price.</p>
    </div>
  );
}

function RequestCard({ game }) {
  return (
    <div className="card p-5">
      <h3 className="text-base font-semibold text-white flex items-center gap-2">
        <FaTruck className="text-ink-400" aria-hidden="true" /> Want a copy delivered?
      </h3>
      <p className="mt-1 text-sm text-ink-400">
        Send us a request by email with your name, address and phone number, and we&apos;ll reply with the details.
      </p>
      <a
        href={mailtoLink({
          subject: `Game delivery request: ${game.name || "a game"}`,
          body: `Hi,\n\nI'd like to request ${game.name || "this game"}.\n\nName:\nAddress:\nPhone:\nPlatform (PC, PlayStation, Xbox, Switch):\n\nThanks,`,
        })}
        className="btn-secondary w-full mt-4"
      >
        Request by email
      </a>
    </div>
  );
}

// The section that is in view, for the jump bar's highlight.
function useActiveSection(ready) {
  const [active, setActive] = useState(SECTIONS[0].id);
  useEffect(() => {
    if (!ready || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id.replace(/-side$/, ""));
      },
      { rootMargin: "-35% 0px -60% 0px" }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el && el.offsetParent !== null) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ready]);
  return [active, setActive];
}

export default function GameDetailPage({ params }) {
  const router = useRouter();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  const [shared, setShared] = useState(false);
  const [slow, setSlow] = useState(false);
  const titleRef = useRef(null);
  const id = params?.slug;
  const [active, setActive] = useActiveSection(Boolean(game));

  useEffect(() => {
    if (!id) {
      setError("This link doesn't point to a game.");
      setNotFound(true);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const path = `/api/games/${encodeURIComponent(id)}`;
    setLoading(true);
    setSlow(false);
    setError(null);
    const slowTimer = setTimeout(() => setSlow(true), 6000);

    // RAWG is sometimes slow for a minute. When the server says so (502-504),
    // ask once more by itself before showing an error.
    const load = async () => {
      try {
        return await apiGet(path, undefined, { signal: controller.signal });
      } catch (err) {
        if (err.name === "AbortError" || ![502, 503, 504].includes(err.status)) throw err;
        await new Promise((r) => setTimeout(r, 1500));
        if (controller.signal.aborted) throw err;
        return apiGet(path, undefined, { signal: controller.signal });
      }
    };

    load()
      .then((data) => {
        setGame(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setNotFound(err.status === 404 || err.status === 400);
        setError(err.message || "Failed to fetch game details.");
        setLoading(false);
      })
      .finally(() => clearTimeout(slowTimer));
    return () => {
      controller.abort();
      clearTimeout(slowTimer);
    };
  }, [id, attempt]);

  useEffect(() => {
    if (game?.name) document.title = `${game.name} | GamesFlex`;
  }, [game?.name]);

  // Shows the game's name in the top bar once the big title scrolls away.
  useEffect(() => {
    const el = titleRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), { rootMargin: "-56px 0px 0px 0px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [game]);

  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: game?.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // The visitor closed the share sheet, or the clipboard is blocked.
    }
  };

  // "Where to buy" lives in the sidebar on wide screens and in the page on phones.
  const jump = (e, sectionId) => {
    e.preventDefault();
    let el = document.getElementById(sectionId);
    if (!el || el.offsetParent === null) el = document.getElementById(`${sectionId}-side`);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setActive(sectionId);
    window.history.replaceState(null, "", `#${sectionId}`);
  };

  const topBar = (
    <header className="sticky top-0 z-30 bg-ink-950/90 backdrop-blur border-b border-ink-800/80">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 h-14 flex items-center gap-1">
        <button
          type="button"
          onClick={goBack}
          aria-label="Go back"
          className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-ink-200 hover:bg-ink-800 hover:text-white"
        >
          <FaArrowLeft aria-hidden="true" />
        </button>
        <p
          className={`flex-1 min-w-0 truncate text-center font-display font-semibold text-white transition-opacity ${
            pastHero ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={!pastHero}
        >
          {game?.name}
        </p>
        {game ? (
          <button
            type="button"
            onClick={share}
            aria-label={shared ? "Link copied" : "Share this game"}
            className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-ink-200 hover:bg-ink-800 hover:text-white"
          >
            {shared ? <FaCheck className="text-success" aria-hidden="true" /> : <FaShareAlt aria-hidden="true" />}
          </button>
        ) : (
          <span className="w-11" aria-hidden="true" />
        )}
      </div>
    </header>
  );

  if (loading) {
    return (
      <div className="bg-ink-950 min-h-screen">
        {topBar}
        {slow && (
          <p role="status" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 text-sm text-ink-300 motion-safe:animate-fade-in">
            The games database is slow right now. Still loading…
          </p>
        )}
        <GameDetailSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-ink-950">
        {topBar}
        <div className="flex items-center justify-center p-4 min-h-[70vh]">
          <EmptyState
            tone={notFound ? "neutral" : "error"}
            title={notFound ? "We couldn't find that game" : "This game didn't load"}
            message={
              notFound
                ? "The link may be wrong, or the game was removed from RAWG."
                : `${error} This is usually brief, so trying again often works.`
            }
            actions={
              <>
                {!notFound && (
                  <button onClick={() => setAttempt((n) => n + 1)} className="btn-primary">
                    Try again
                  </button>
                )}
                <Link href="/" className="btn-secondary">
                  Back to games
                </Link>
              </>
            }
          />
        </div>
      </div>
    );
  }

  const year = game.released ? new Date(game.released).getFullYear() : null;
  const developer = game.developers?.[0]?.name;
  const parents = (game.parent_platforms || []).map((p) => p.platform).filter((p) => PLATFORM_ICONS[p.slug]);
  const hasSpecs = game.platforms?.some((p) => p.requirements?.minimum || p.requirements?.recommended);

  const stats = [
    { label: "Player rating", value: game.rating ? game.rating.toFixed(1) : "–", sub: "out of 5", Icon: FaStar, tone: "text-warning", valueTone: "text-white" },
    {
      label: "Metacritic",
      value: game.metacritic || "–",
      sub: game.metacritic ? "critic score" : "not rated yet",
      Icon: FaTrophy,
      tone: game.metacritic ? metaTone(game.metacritic) : "text-ink-500",
      valueTone: game.metacritic ? metaTone(game.metacritic) : "text-white",
    },
    { label: "Playtime", value: game.playtime ? `${game.playtime} h` : "–", sub: "on average", Icon: FaClock, tone: "text-ink-300", valueTone: "text-white" },
    { label: "Achievements", value: game.achievements_count ? compact(game.achievements_count) : "–", sub: "to unlock", Icon: FaTrophy, tone: "text-ink-300", valueTone: "text-white" },
  ];

  return (
    <div className="bg-ink-950 min-h-screen text-ink-100 pb-16 motion-safe:animate-fade-in">
      {topBar}

      {/* Hero */}
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <GameImage src={game.background_image} alt="" priority className="opacity-50 scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/40 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-8 sm:pb-10 grid gap-8 lg:grid-cols-[1fr,380px] lg:items-end">
          <div className="min-w-0 motion-safe:animate-fade-up">
            {game.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {game.genres.slice(0, 4).map((g) => (
                  <span key={g.id} className="px-2.5 py-1 rounded-md bg-ink-900/80 border border-ink-700 text-xs text-ink-200">
                    {g.name}
                  </span>
                ))}
              </div>
            )}
            <h1 ref={titleRef} className="text-3xl sm:text-5xl font-bold text-white text-balance leading-tight">
              {game.name}
            </h1>
            <p className="mt-3 text-ink-300 text-sm sm:text-base">
              {[year || (game.tba ? "TBA" : null), developer, game.esrb_rating?.name].filter(Boolean).join(" · ")}
            </p>

            {parents.length > 0 && (
              <ul className="mt-4 flex flex-wrap items-center gap-3 text-ink-300" aria-label="Platforms">
                {parents.map((p) => {
                  const Icon = PLATFORM_ICONS[p.slug];
                  return (
                    <li key={p.id} title={p.name}>
                      <Icon aria-hidden="true" className="text-lg" />
                      <span className="sr-only">{p.name}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#buy" onClick={(e) => jump(e, "buy")} className="btn-primary">
                <FaStore aria-hidden="true" /> Where to buy
              </a>
              {hasSpecs && (
                <a href="#specs" onClick={(e) => jump(e, "specs")} className="btn-secondary">
                  <FaDesktop aria-hidden="true" /> Can my PC run it?
                </a>
              )}
            </div>
          </div>

          <div className="hidden lg:block relative aspect-video rounded-card overflow-hidden border border-ink-700 shadow-2xl shadow-black/50 motion-safe:animate-fade-up [animation-delay:120ms]">
            <GameImage src={game.background_image_additional || game.background_image} alt={`${game.name} screenshot`} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Numbers at a glance */}
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map(({ label, value, sub, Icon, tone, valueTone }, i) => (
            <li key={label} className="card p-4 motion-safe:animate-fade-up" style={{ animationDelay: `${80 + i * 50}ms` }}>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink-400">
                <Icon className={tone} aria-hidden="true" /> {label}
              </div>
              <div className={`mt-2 text-2xl font-display font-bold tabular-nums ${valueTone}`}>{value}</div>
              <div className="text-xs text-ink-500">{sub}</div>
            </li>
          ))}
        </ul>

        {/* Jump bar */}
        <nav aria-label="Sections" className="sticky top-14 z-20 -mx-4 sm:mx-0 mt-6 bg-ink-950/90 backdrop-blur border-b border-ink-800">
          <ul className="flex overflow-x-auto no-scrollbar px-4 sm:px-0">
            {SECTIONS.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  onClick={(e) => jump(e, s.id)}
                  aria-current={active === s.id ? "true" : undefined}
                  className={`inline-flex items-center min-h-[48px] px-3 sm:px-4 text-sm font-medium border-b-2 transition-colors ${
                    active === s.id ? "border-accent text-white" : "border-transparent text-ink-400 hover:text-white"
                  }`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr,340px] lg:items-start">
          <main id="main" className="space-y-6 min-w-0">
            <SectionCard id="about" title={`About ${game.name}`}>
              <Description html={game.description} />
              <Facts game={game} />
              <Tags tags={game.tags} />
            </SectionCard>

            <SectionCard id="specs" title="System requirements" subtitle="What your device needs to run it, as the stores list it." delay={60}>
              <SystemRequirements platforms={game.platforms} gameName={game.name} />
            </SectionCard>

            <SectionCard id="ratings" title="Ratings" subtitle="How players and critics scored it." delay={90}>
              <Ratings game={game} />
            </SectionCard>

            {/* Phones: the store list sits in the page. Wide screens: it is in the sidebar. */}
            <div className="lg:hidden">
              <SectionCard id="buy" title="Where to buy" subtitle="Official stores listed for this game.">
                <BuyLinks game={game} />
              </SectionCard>
            </div>

            <SectionCard id="community" title="Community" subtitle="How many people are talking about it." delay={120}>
              <Community game={game} />
            </SectionCard>

            <div className="lg:hidden">
              <RequestCard game={game} />
            </div>
          </main>

          <aside className="hidden lg:block space-y-6 lg:sticky lg:top-32">
            <section id="buy-side" aria-labelledby="buy-side-heading" className="card p-5 scroll-mt-32">
              <h2 id="buy-side-heading" className="text-lg font-semibold text-white">
                Where to buy
              </h2>
              <p className="text-sm text-ink-400 mb-4">Official stores listed for this game.</p>
              <BuyLinks game={game} />
            </section>
            <RequestCard game={game} />
          </aside>
        </div>
      </div>
    </div>
  );
}
