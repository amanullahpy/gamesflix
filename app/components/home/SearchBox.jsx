"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";
import { apiGet } from "@/lib/client/api";

const HISTORY_KEY = "gamesflix:search-history";

function loadHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(list) ? list.filter((x) => typeof x === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

// Search input with typo-tolerant suggestions while typing.
// Suggestions come from a cached title list on the server, debounced so a
// request goes out only after the visitor pauses typing.
export default function SearchBox({ initialValue = "", onSearch }) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef(null);
  const [value, setValue] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [history, setHistory] = useState([]);

  useEffect(() => setHistory(loadHistory()), []);
  useEffect(() => setValue(initialValue), [initialValue]);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2 || q === initialValue) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      apiGet("/api/games/suggest", { q }, { signal: controller.signal })
        .then((data) => {
          setSuggestions(data.results);
          setActive(-1);
        })
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, initialValue]);

  const submit = (term) => {
    const q = term.trim().slice(0, 80);
    setOpen(false);
    inputRef.current?.blur();
    if (q) {
      const next = [q, ...history.filter((h) => h.toLowerCase() !== q.toLowerCase())].slice(0, 5);
      setHistory(next);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {}
    }
    onSearch(q);
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {}
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" && suggestions.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && suggestions[active]) router.push(`/game/${suggestions[active].id}`);
      else submit(value);
    }
  };

  const showList = open && suggestions.length > 0;

  return (
    <div className="relative w-full max-w-3xl mx-auto mb-10 px-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        className="relative"
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search games
        </label>
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 text-xl pointer-events-none" aria-hidden="true" />
        <input
          id={`${listId}-input`}
          ref={inputRef}
          type="search"
          inputMode="search"
          autoComplete="off"
          maxLength={80}
          placeholder="Search games, e.g. witcher or gta 5"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          className="w-full pl-12 pr-24 py-3 text-base sm:text-lg text-white bg-ink-900 border border-ink-800 rounded-xl placeholder:text-ink-500 focus:outline-none focus:ring-2 focus:ring-accent [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setSuggestions([]);
              if (initialValue) onSearch("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-14 top-1/2 -translate-y-1/2 p-2 text-ink-400 hover:text-white"
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-accent text-accent-ink hover:bg-accent-hover rounded-lg"
        >
          <FiSearch className="h-5 w-5" aria-hidden="true" />
        </button>

        {showList && (
          <ul
            id={`${listId}-list`}
            role="listbox"
            className="absolute z-30 mt-2 w-full bg-ink-900 border border-ink-800 rounded-xl shadow-2xl overflow-hidden"
          >
            {suggestions.map((s, i) => (
              <li
                key={s.id}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  router.push(`/game/${s.id}`);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex items-center justify-between px-4 py-3 cursor-pointer text-sm ${
                  i === active ? "bg-ink-800 text-white" : "text-ink-200"
                }`}
              >
                <span className="truncate">{s.name}</span>
                {s.released && <span className="ml-3 text-xs text-ink-500">{s.released.slice(0, 4)}</span>}
              </li>
            ))}
          </ul>
        )}
      </form>

      {history.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-ink-400">Recent searches:</span>
          {history.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => submit(term)}
              className="px-3 py-1 text-xs bg-ink-900 border border-ink-800 hover:bg-ink-800 text-ink-200 rounded-full"
            >
              {term}
            </button>
          ))}
          <button type="button" onClick={clearHistory} className="text-xs text-ink-500 hover:text-ink-300 underline">
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
