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

const secondaryBtn =
  "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-gray-700 text-white hover:bg-gray-600";
const primaryBtn =
  "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-purple-600 text-white hover:bg-purple-700";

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
      className={`px-4 sm:px-6 py-2.5 rounded-lg font-medium flex items-center text-sm sm:text-base ${
        tab === id ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"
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
              ? "Nothing released in the last two years matches. The All Games tab searches every year."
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game, i) => (
          <GameCard key={game.id} game={game} isRecent={isRecent} priority={i < 3} />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-b from-gray-900 to-gray-800 min-h-screen pb-10">
      <Navbar />
      <FeaturedSlider />

      <SearchBox initialValue={query} onSearch={runSearch} />

      <main className="max-w-7xl mx-auto px-4">
        <div className="flex justify-center mb-8">
          <div role="tablist" aria-label="Game lists" className="bg-gray-800 p-1 rounded-xl inline-flex">
            {tabButton("all", "All Games", FiTrendingUp)}
            {tabButton("recent", "Recent Games", FiClock)}
          </div>
        </div>

        {query && tab === "all" && !all.loading && !all.error && (
          <div className="mb-8 text-center" aria-live="polite">
            {corrected ? (
              <p className="text-white text-lg">
                No results for &ldquo;{query}&rdquo;. Showing results for <strong>&ldquo;{corrected}&rdquo;</strong>.
              </p>
            ) : all.data?.results?.length ? (
              <p className="text-white text-lg">
                {all.data.count.toLocaleString()} results for &ldquo;{query}&rdquo;
              </p>
            ) : null}
            {suggestion && (
              <p className="mt-2 text-gray-300">
                Did you mean{" "}
                <button onClick={() => runSearch(suggestion)} className="text-purple-300 underline hover:text-purple-200">
                  {suggestion}
                </button>
                ?
              </p>
            )}
            {(corrected || all.data?.results?.length > 0) && (
              <button onClick={clearSearch} className="mt-2 text-purple-300 hover:text-purple-200 text-sm">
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
        <div className="bg-gradient-to-b from-gray-900 to-gray-800 min-h-screen pb-10">
          <Navbar />
          <FeaturedSlider />
          <div className="max-w-7xl mx-auto px-4 pt-24">
            <GameGridSkeleton count={9} />
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
