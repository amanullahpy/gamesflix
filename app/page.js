"use client";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { FiClock, FiTrendingUp, FiSearch, FiRefreshCw, FiWifiOff } from "react-icons/fi";
import Navbar from "./components/Navbar";
import FeaturedSlider from "./components/FeaturedSlides";
import Footer from "./components/Footer";
import GameCard from "./components/GameCard";
import EmptyState from "./components/EmptyState";
import { GameGridSkeleton } from "./components/Skeletons";
import SearchBox from "./components/home/SearchBox";
import Pagination from "./components/home/Pagination";
import { apiGet } from "@/lib/client/api";

const PAGE_SIZE = 21;
const MAX_PAGES = 500; // the API route accepts pages 1-500

// Loads one list from /api/games and reports loading, error and data.
function useGames(params, enabled = true) {
  const key = JSON.stringify(params);
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    apiGet("/api/games", JSON.parse(key), { signal: controller.signal })
      .then((data) => setState({ loading: false, error: null, data }))
      .catch((err) => {
        if (err.name !== "AbortError") setState({ loading: false, error: err, data: null });
      });
    return () => controller.abort();
  }, [key, enabled, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

const secondaryBtn = "btn-secondary";
const primaryBtn = "btn-primary";

function ErrorState({ error, onRetry }) {
  const rateLimited = error?.status === 429;
  return (
    <EmptyState
      tone="error"
      icon={FiWifiOff}
      title={rateLimited ? "Slow down a little" : "Games didn't load"}
      message={rateLimited ? "You've made a lot of requests in a short time. Wait a minute, then try again." : error?.message}
      actions={
        <button onClick={onRetry} className={primaryBtn}>
          <FiRefreshCw aria-hidden="true" /> Try again
        </button>
      }
    />
  );
}

function HomeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL holds the search, page and tab, so Back works and links can be shared.
  const query = (searchParams.get("q") || "").slice(0, 80);
  const page = Math.min(Math.max(parseInt(searchParams.get("page") || "1", 10) || 1, 1), MAX_PAGES);
  const tab = searchParams.get("tab") === "recent" ? "recent" : "all";

  const setParams = useCallback(
    (updates, { scroll = false } = {}) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === null || v === "" || (k === "page" && v === 1) || (k === "tab" && v === "all")) next.delete(k);
        else next.set(k, String(v));
      }
      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll });
    },
    [router, pathname, searchParams]
  );

  const year = new Date().getFullYear();
  const all = useGames({ page, page_size: PAGE_SIZE, search: query, ordering: query ? undefined : "-rating" });
  // Recent games only load when that tab is opened, and not again on page changes.
  const recent = useGames(
    { page_size: 12, search: query, ordering: "-released", dates: `${year - 2}-01-01,${year}-12-31` },
    tab === "recent"
  );

  const totalPages = Math.min(Math.ceil((all.data?.count || 0) / PAGE_SIZE), MAX_PAGES);
  const corrected = all.data?.corrected;
  const suggestion = all.data?.suggestion;

  const runSearch = (q) => setParams({ q, page: 1, tab: "all" });
  const clearSearch = () => setParams({ q: "", page: 1 });

  const tabButton = (id, label, Icon) => (
    <button
      role="tab"
      aria-selected={tab === id}
      onClick={() => setParams({ tab: id })}
      className={`min-h-[40px] px-4 rounded-md font-medium flex items-center text-sm transition-colors ${
        tab === id ? "bg-ink-700 text-white" : "text-ink-400 hover:text-white"
      }`}
    >
      <Icon className="mr-2" aria-hidden="true" /> {label}
    </button>
  );

  const renderList = (list, { isRecent = false } = {}) => {
    if (list.loading) return <GameGridSkeleton count={isRecent ? 6 : 9} />;
    if (list.error) return <ErrorState error={list.error} onRetry={list.retry} />;
    const games = list.data?.results || [];
    if (!games.length) {
      return query ? (
        <EmptyState
          icon={FiSearch}
          title={`No ${isRecent ? "recent " : ""}games match "${query}"`}
          message={
            isRecent
              ? "Nothing released in the last two years matches. \u201cAll games\u201d searches every year."
              : "Check the spelling, or try a shorter name like \u201cwitcher\u201d instead of the full title."
          }
          actions={
            <>
              {isRecent && (
                <button onClick={() => setParams({ tab: "all" })} className={primaryBtn}>
                  Search all games
                </button>
              )}
              <button onClick={clearSearch} className={secondaryBtn}>
                Clear search
              </button>
            </>
          }
        />
      ) : (
        <EmptyState title="No games to show right now" message="Please check back in a little while." />
      );
    }
    return (
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {games.map((game, i) => (
          <GameCard key={game.id} game={game} isRecent={isRecent} priority={i < 3} index={i} />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-ink-950 min-h-screen pb-10">
      <Navbar />
      <FeaturedSlider />

      <SearchBox initialValue={query} onSearch={runSearch} />

      <main id="main" className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{query ? "Search results" : tab === "recent" ? "New releases" : "Top rated games"}</h2>
          <div role="tablist" aria-label="Game lists" className="bg-ink-900 border border-ink-800 p-1 rounded-lg inline-flex">
            {tabButton("all", "All games", FiTrendingUp)}
            {tabButton("recent", "New releases", FiClock)}
          </div>
        </div>

        {query && tab === "all" && !all.loading && !all.error && (
          <div className="mb-6 text-ink-300" aria-live="polite">
            {corrected ? (
              <p>
                No results for &ldquo;{query}&rdquo;. Showing results for <strong>&ldquo;{corrected}&rdquo;</strong>.
              </p>
            ) : all.data?.results?.length ? (
              <p>
                {all.data.count.toLocaleString()} results for &ldquo;{query}&rdquo;
              </p>
            ) : null}
            {suggestion && (
              <p className="mt-1">
                Did you mean{" "}
                <button onClick={() => runSearch(suggestion)} className="text-accent underline hover:text-accent-hover">
                  {suggestion}
                </button>
                ?
              </p>
            )}
            {(corrected || all.data?.results?.length > 0) && (
              <button onClick={clearSearch} className="mt-1 text-accent hover:text-accent-hover text-sm">
                Clear search
              </button>
            )}
          </div>
        )}

        <section role="tabpanel" aria-label={tab === "all" ? "All games" : "Recent games"}>
          {tab === "all" ? (
            <>
              {renderList(all)}
              {!all.loading && !all.error && (
                <Pagination
                  current={page}
                  total={totalPages}
                  onChange={(p) => setParams({ page: p }, { scroll: true })}
                />
              )}
            </>
          ) : (
            renderList(recent, { isRecent: true })
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

// useSearchParams needs a Suspense boundary; show the page shell with
// skeleton cards (instead of a blank "Loading...") until it is ready.
export default function GamingPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-ink-950 min-h-screen pb-10">
          <Navbar />
          <FeaturedSlider />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24">
            <GameGridSkeleton count={9} />
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
