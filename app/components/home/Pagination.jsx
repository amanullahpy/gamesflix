import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

function pageList(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
}

const btn =
  "min-w-[2.5rem] h-10 px-3 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function Pagination({ current, total, onChange }) {
  if (total <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-1 sm:gap-2 mt-10">
      <button
        className={`${btn} bg-ink-900 text-ink-200 hover:bg-ink-800 flex items-center`}
        onClick={() => onChange(current - 1)}
        disabled={current === 1}
        aria-label="Previous page"
      >
        <FiChevronLeft aria-hidden="true" />
        <span className="hidden sm:inline ml-1">Prev</span>
      </button>

      {/* Full page list on larger screens, compact label on phones */}
      <span className="sm:hidden px-3 text-sm text-ink-300">
        Page {current} of {total}
      </span>
      <div className="hidden sm:flex items-center gap-1">
        {pageList(current, total).map((p) =>
          typeof p === "string" ? (
            <span key={p} className="px-1 text-ink-500" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              aria-current={p === current ? "page" : undefined}
              className={`${btn} ${p === current ? "bg-accent text-accent-ink" : "bg-ink-900 text-ink-200 hover:bg-ink-800"}`}
            >
              {p}
            </button>
          )
        )}
      </div>

      <button
        className={`${btn} bg-ink-900 text-ink-200 hover:bg-ink-800 flex items-center`}
        onClick={() => onChange(current + 1)}
        disabled={current === total}
        aria-label="Next page"
      >
        <span className="hidden sm:inline mr-1">Next</span>
        <FiChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}
