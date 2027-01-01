"use client";
import React, { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiExternalLink, FiRefreshCw, FiWifiOff } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import Pagination from "../components/home/Pagination";
import { apiGet } from "@/lib/client/api";

const SOURCES = [
  { id: "", name: "All sources" },
  { id: "gamespot", name: "GameSpot" },
  { id: "pcgamer", name: "PC Gamer" },
  { id: "polygon", name: "Polygon" },
  { id: "eurogamer", name: "Eurogamer" },
];

function timeAgo(iso) {
  if (!iso) return "";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const pulse = "bg-ink-800 rounded motion-safe:animate-pulse";

function NewsSkeleton() {
  return (
    <div role="status" className="grid gap-4 sm:gap-6">
      <span className="sr-only">Loading news…</span>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="card p-3 sm:p-4 flex gap-4" aria-hidden="true">
          <div className={`${pulse} w-28 sm:w-48 aspect-[16/10] shrink-0`} />
          <div className="flex-1 space-y-3 py-1">
            <div className={`${pulse} h-3 w-24`} />
            <div className={`${pulse} h-5 w-11/12`} />
            <div className={`${pulse} h-3 w-full hidden sm:block`} />
            <div className={`${pulse} h-3 w-4/5 hidden sm:block`} />
          </div>
        </div>
      ))}
    </div>
  );
}

function NewsCard({ item, featured }) {
  return (
    <article className={`card overflow-hidden group ${featured ? "" : "flex gap-4 p-3 sm:p-4"}`}>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className={featured ? "block" : "flex gap-4 w-full"}
        aria-label={`${item.title} (opens ${item.source} in a new tab)`}
      >
        <div
          className={`relative overflow-hidden bg-ink-800 shrink-0 ${
            featured ? "aspect-[16/8]" : "w-28 sm:w-48 aspect-[16/10] rounded-lg"
          }`}
        >
          {item.image ? (
            // Publisher images come from many hosts, so a plain lazy <img> is used.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              loading={featured ? "eager" : "lazy"}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          ) : null}
        </div>
        <div className={featured ? "p-4 sm:p-6" : "min-w-0 flex-1 py-0.5"}>
          <p className="text-xs text-ink-400 flex items-center gap-2">
            <span className="font-semibold text-accent">{item.source}</span>
            {item.publishedAt && (
              <time dateTime={item.publishedAt}>{timeAgo(item.publishedAt)}</time>
            )}
          </p>
          <h2
            className={`mt-1.5 font-semibold text-white group-hover:text-accent transition-colors ${
              featured ? "text-xl sm:text-3xl" : "text-base sm:text-lg line-clamp-3 sm:line-clamp-2"
            }`}
          >
            {item.title}
          </h2>
          {item.summary && (
            <p className={`mt-2 text-sm text-ink-300 leading-relaxed ${featured ? "sm:text-base line-clamp-3" : "hidden sm:block line-clamp-2"}`}>
              {item.summary}
            </p>
          )}
          <span className="mt-3 inline-flex items-center gap-1 text-xs text-ink-400 group-hover:text-ink-200">
            Read on {item.source} <FiExternalLink aria-hidden="true" />
          </span>
        </div>
      </a>
    </article>
  );
}

function NewsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = Math.min(Math.max(parseInt(searchParams.get("page") || "1", 10) || 1, 1), 10);
  const source = SOURCES.some((s) => s.id === searchParams.get("source")) ? searchParams.get("source") : "";

  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    apiGet("/api/news", { page, source }, { signal: controller.signal })
      .then((data) => setState({ loading: false, error: null, data }))
      .catch((err) => err.name !== "AbortError" && setState({ loading: false, error: err, data: null }));
    return () => controller.abort();
  }, [page, source, attempt]);

  const go = (updates) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => (v && !(k === "page" && v === 1) ? next.set(k, String(v)) : next.delete(k)));
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
  };

  const { loading, error, data } = state;
  const down = data?.sources?.filter((s) => !s.ok).map((s) => s.name) || [];

  return (
    <>
      <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 mb-6" role="group" aria-label="Filter by source">
        {SOURCES.map((s) => (
          <button
            key={s.id || "all"}
            onClick={() => go({ source: s.id, page: 1 })}
            aria-pressed={source === s.id}
            className={`shrink-0 min-h-[40px] px-4 rounded-full text-sm font-medium border transition-colors ${
              source === s.id ? "bg-ink-100 text-ink-950 border-ink-100" : "bg-ink-900 text-ink-300 border-ink-800 hover:text-white"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {loading ? (
        <NewsSkeleton />
      ) : error ? (
        <EmptyState
          tone="error"
          icon={FiWifiOff}
          title="News didn't load"
          message={error.status === 429 ? "Too many requests. Wait a minute, then try again." : error.message}
          actions={
            <button onClick={() => setAttempt((n) => n + 1)} className="btn-primary">
              <FiRefreshCw aria-hidden="true" /> Try again
            </button>
          }
        />
      ) : !data.items.length ? (
        <EmptyState
          title="No news right now"
          message={source ? "This source has no stories at the moment. Try all sources." : "The news sources didn't send any stories. Please check back soon."}
          actions={source ? <button onClick={() => go({ source: "", page: 1 })} className="btn-secondary">Show all sources</button> : null}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:gap-6">
            {data.items.map((item, i) => (
              <NewsCard key={item.url} item={item} featured={i === 0 && page === 1} />
            ))}
          </div>
          <Pagination current={data.page} total={data.totalPages} onChange={(p) => go({ page: p })} />
          {down.length > 0 && (
            <p className="mt-6 text-center text-xs text-ink-500">Couldn&apos;t reach {down.join(", ")} just now.</p>
          )}
        </>
      )}
    </>
  );
}

export default function News() {
  return (
    <>
      <Navbar />
      <main id="main" className="max-w-4xl mx-auto px-4 sm:px-6 min-h-screen">
        <PageHeader
          eyebrow="News"
          title="Latest game news"
          intro="Headlines from GameSpot, PC Gamer, Polygon and Eurogamer, newest first. Each story opens on the publisher's site."
        />
        <Suspense fallback={<NewsSkeleton />}>
          <NewsContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
