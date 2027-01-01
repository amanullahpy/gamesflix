"use client";
import { useMemo, useState } from "react";
import {
  FaWindows, FaApple, FaLinux, FaDesktop, FaMicrochip, FaMemory, FaHdd, FaCubes,
  FaWifi, FaVolumeUp, FaVrCardboard, FaInfoCircle, FaCopy, FaCheck, FaAndroid, FaMobileAlt,
} from "react-icons/fa";
import { BsGpuCard } from "react-icons/bs";
import { compareRequirements, firstSize } from "@/lib/requirements";

const ROW_ICONS = {
  os: FaDesktop,
  cpu: FaMicrochip,
  memory: FaMemory,
  gpu: BsGpuCard,
  directx: FaCubes,
  storage: FaHdd,
  network: FaWifi,
  sound: FaVolumeUp,
  vr: FaVrCardboard,
  notes: FaInfoCircle,
};

function platformIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("android")) return FaAndroid;
  if (n === "ios" || n.includes("iphone") || n.includes("ipad")) return FaMobileAlt;
  if (n.includes("mac")) return FaApple;
  if (n.includes("linux")) return FaLinux;
  return FaWindows;
}

function shortName(name = "") {
  if (/^pc$/i.test(name)) return "Windows";
  return name;
}

// The two figures people check first: how much RAM and how much disk.
function Glance({ data, level }) {
  const pick = (key) => {
    const row = data.rows.find((r) => r.key === key);
    if (!row) return null;
    return firstSize(row[level]) || firstSize(row.minimum) || null;
  };
  const items = [
    { label: "Memory", value: pick("memory"), Icon: FaMemory },
    { label: "Storage", value: pick("storage"), Icon: FaHdd },
  ].filter((i) => i.value);
  if (!items.length) return null;
  return (
    <div className="grid grid-cols-2 gap-3 mb-5">
      {items.map(({ label, value, Icon }) => (
        <div key={label} className="rounded-lg bg-ink-850 border border-ink-800 px-4 py-3 flex items-center gap-3">
          <Icon className="text-accent text-lg shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-ink-400">{label}</div>
            <div className="text-white font-semibold tabular-nums">{value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Note({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 220;
  return (
    <li className="flex gap-2">
      <FaInfoCircle className="mt-0.5 shrink-0 text-ink-500" aria-hidden="true" />
      <span className="min-w-0">
        <span className={long && !open ? "line-clamp-3" : ""}>{text}</span>
        {long && (
          <button type="button" onClick={() => setOpen((v) => !v)} className="mt-1 block text-xs font-semibold text-accent hover:text-accent-hover">
            {open ? "Show less" : "Show all"}
          </button>
        )}
      </span>
    </li>
  );
}

function Notes({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="mt-4 space-y-1.5 text-sm text-ink-400">
      {items.map((n, i) => (
        <Note key={i} text={n} />
      ))}
    </ul>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; nothing else to do.
    }
  };
  return (
    <button type="button" onClick={copy} className="btn-secondary !min-h-[36px] !px-3 text-xs" aria-live="polite">
      {copied ? <FaCheck className="text-success" aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
      {copied ? "Copied" : "Copy specs"}
    </button>
  );
}

export default function SystemRequirements({ platforms = [], gameName = "" }) {
  const list = useMemo(
    () =>
      platforms
        .filter((p) => p.requirements?.minimum || p.requirements?.recommended)
        .map((p) => ({ id: p.platform.id, name: shortName(p.platform.name), data: compareRequirements(p.requirements) }))
        .sort((a, b) => (b.name === "Windows") - (a.name === "Windows")),
    [platforms]
  );
  const [platformId, setPlatformId] = useState(null);
  const [level, setLevel] = useState("minimum");

  if (!list.length) {
    return (
      <div className="rounded-lg border border-dashed border-ink-700 p-6 text-center">
        <FaDesktop className="mx-auto text-2xl text-ink-500" aria-hidden="true" />
        <p className="mt-3 text-sm text-ink-300">No system requirements are listed for this game.</p>
        <p className="mt-1 text-xs text-ink-500">Console games and older titles often don&apos;t publish them.</p>
      </div>
    );
  }

  const current = list.find((p) => p.id === platformId) || list[0];
  const { data } = current;
  const bothLevels = data.hasMinimum && data.hasRecommended;
  const shownLevel = bothLevels ? level : data.hasMinimum ? "minimum" : "recommended";
  const copyText = [
    `${gameName} (${current.name})`,
    ...data.rows.map(
      (r) => `${r.label}: ${r.minimum || "-"}${data.hasRecommended ? ` | Recommended: ${r.recommended || "-"}` : ""}`
    ),
  ].join("\n");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {list.length > 1 && (
          <div role="tablist" aria-label="Platform" className="inline-flex rounded-lg bg-ink-850 border border-ink-800 p-1">
            {list.map((p) => {
              const Icon = platformIcon(p.name);
              const active = p.id === current.id;
              return (
                <button
                  key={p.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPlatformId(p.id)}
                  className={`min-h-[36px] px-3 rounded-md text-sm font-medium inline-flex items-center gap-2 transition-colors ${
                    active ? "bg-ink-700 text-white" : "text-ink-400 hover:text-white"
                  }`}
                >
                  <Icon aria-hidden="true" /> {p.name}
                </button>
              );
            })}
          </div>
        )}
        {list.length === 1 && (
          <span className="inline-flex items-center gap-2 text-sm text-ink-300">
            {(() => {
              const Icon = platformIcon(current.name);
              return <Icon aria-hidden="true" />;
            })()}
            {current.name}
          </span>
        )}

        {/* On phones one level at a time; on wider screens both side by side. */}
        {bothLevels && (
          <div role="tablist" aria-label="Requirement level" className="md:hidden inline-flex rounded-lg bg-ink-850 border border-ink-800 p-1">
            {["minimum", "recommended"].map((l) => (
              <button
                key={l}
                role="tab"
                aria-selected={shownLevel === l}
                onClick={() => setLevel(l)}
                className={`min-h-[36px] px-3 rounded-md text-sm font-medium capitalize transition-colors ${
                  shownLevel === l ? "bg-accent text-accent-ink" : "text-ink-400 hover:text-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        )}
        <div className="ml-auto">
          <CopyButton text={copyText} />
        </div>
      </div>

      <Glance data={data} level={shownLevel} />

      {data.rows.length > 0 ? (
        <>
          {/* Phones: a list for the chosen level */}
          <dl className="md:hidden divide-y divide-ink-800 rounded-lg border border-ink-800 overflow-hidden">
            {data.rows
              .filter((r) => r[shownLevel])
              .map((r) => {
                const Icon = ROW_ICONS[r.key] || FaInfoCircle;
                return (
                  <div key={r.key} className="flex gap-3 p-3.5 bg-ink-900">
                    <Icon className="mt-1 shrink-0 text-ink-400" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-xs uppercase tracking-wider text-ink-400">{r.label}</dt>
                      <dd className="mt-0.5 text-sm text-ink-100 break-words">{r[shownLevel]}</dd>
                    </div>
                  </div>
                );
              })}
          </dl>

          {/* Wider screens: both levels side by side */}
          <div className="hidden md:block rounded-lg border border-ink-800 overflow-hidden">
            <table className="w-full text-sm">
              <caption className="sr-only">
                System requirements for {gameName} on {current.name}
              </caption>
              <thead className="bg-ink-850 text-left">
                <tr>
                  <th scope="col" className="w-40 px-4 py-3 font-medium text-ink-400">Component</th>
                  {data.hasMinimum && <th scope="col" className="px-4 py-3 font-semibold text-white">Minimum</th>}
                  {data.hasRecommended && (
                    <th scope="col" className="px-4 py-3 font-semibold text-accent">Recommended</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800">
                {data.rows.map((r) => {
                  const Icon = ROW_ICONS[r.key] || FaInfoCircle;
                  return (
                    <tr key={r.key} className="align-top hover:bg-ink-850/60 transition-colors">
                      <th scope="row" className="px-4 py-3 font-medium text-ink-300">
                        <span className="inline-flex items-center gap-2">
                          <Icon className="text-ink-500" aria-hidden="true" /> {r.label}
                        </span>
                      </th>
                      {data.hasMinimum && <td className="px-4 py-3 text-ink-100 break-words">{r.minimum || <span className="text-ink-500">Same or not listed</span>}</td>}
                      {data.hasRecommended && (
                        <td className="px-4 py-3 text-ink-100 break-words">{r.recommended || <span className="text-ink-500">Same or not listed</span>}</td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <Notes items={[...new Set([...data.minNotes, ...data.recNotes])]} />
    </div>
  );
}
