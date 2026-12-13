"use client";

/**
 * Compare-any-tools engine.
 *
 * Selection lives in the URL as /compare?tools=nmap,ffuf,gobuster so a
 * comparison is shareable and restorable on load. That query-param scheme
 * deliberately cannot collide with the /compare/[slug] verdict routes.
 * Differences are highlighted neutrally — there is no winner column;
 * each tool gets a "best for" framing instead.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { DifficultyBadge } from "@/components/ToolCard";
import { profileFor } from "@/components/compare/tool-profiles";
import { formatStars, type Tool } from "@/lib/types";

const MAX_TOOLS = 3;

const PRESETS: { label: string; slugs: string[] }[] = [
  { label: "ffuf vs Gobuster", slugs: ["ffuf", "gobuster"] },
  { label: "Subfinder vs Amass", slugs: ["subfinder", "amass"] },
  { label: "Hydra vs John vs Hashcat", slugs: ["hydra", "john-the-ripper", "hashcat"] },
  { label: "Nmap vs Wireshark", slugs: ["nmap", "wireshark"] },
  { label: "Lynis vs Suricata vs Wazuh", slugs: ["lynis", "suricata", "wazuh"] },
  { label: "SecLists vs PayloadsAllTheThings", slugs: ["seclists", "payloads-all-the-things"] },
];

function parseToolsParam(raw: string | null, valid: Set<string>): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const slug = part.trim().toLowerCase();
    if (slug && valid.has(slug) && !seen.has(slug)) {
      seen.add(slug);
      out.push(slug);
    }
    if (out.length >= MAX_TOOLS) break;
  }
  return out;
}

interface Row {
  id: string;
  label: string;
  /** Plain-text value used for difference detection. */
  value: (tool: Tool) => string;
  render: (tool: Tool) => React.ReactNode;
}

export default function CompareEngine({
  tools,
  categoryNames,
}: {
  tools: Tool[];
  categoryNames: Record<string, string>;
}) {
  const searchParams = useSearchParams();
  const bySlug = useMemo(() => new Map(tools.map((t) => [t.slug, t])), [tools]);
  const validSlugs = useMemo(() => new Set(tools.map((t) => t.slug)), [tools]);

  const [selected, setSelected] = useState<string[]>(() =>
    parseToolsParam(searchParams.get("tools"), validSlugs),
  );
  const [query, setQuery] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [diffOnly, setDiffOnly] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedTools = selected
    .map((slug) => bySlug.get(slug))
    .filter((t): t is Tool => Boolean(t));

  /* Keep the URL in sync without a navigation / RSC refetch. */
  const syncUrl = useCallback((slugs: string[]) => {
    const url = new URL(window.location.href);
    if (slugs.length > 0) url.searchParams.set("tools", slugs.join(","));
    else url.searchParams.delete("tools");
    window.history.replaceState(null, "", url.toString());
  }, []);

  const applySelection = useCallback(
    (slugs: string[]) => {
      const next = slugs.slice(0, MAX_TOOLS);
      setSelected(next);
      syncUrl(next);
    },
    [syncUrl],
  );

  /* Back/forward buttons restore the selection encoded in the URL. */
  useEffect(() => {
    function onPopState() {
      const raw = new URLSearchParams(window.location.search).get("tools");
      setSelected(parseToolsParam(raw, validSlugs));
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [validSlugs]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools
      .filter((t) => !selected.includes(t.slug))
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.slug.includes(q) ||
          t.tagline.toLowerCase().includes(q) ||
          (categoryNames[t.category] ?? t.category).toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [tools, selected, query, categoryNames]);

  useEffect(() => setHighlight(0), [query, pickerOpen]);

  function addTool(slug: string) {
    if (selected.includes(slug) || selected.length >= MAX_TOOLS) return;
    applySelection([...selected, slug]);
    setQuery("");
    inputRef.current?.focus();
  }

  function removeTool(slug: string) {
    applySelection(selected.filter((s) => s !== slug));
  }

  function moveTool(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= selected.length) return;
    const next = [...selected];
    [next[index], next[target]] = [next[target], next[index]];
    applySelection(next);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  }

  function onPickerKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setPickerOpen(true);
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      const pick = suggestions[highlight];
      if (pickerOpen && pick) {
        e.preventDefault();
        addTool(pick.slug);
      }
    } else if (e.key === "Escape") {
      setPickerOpen(false);
    }
  }

  const rows: Row[] = [
    {
      id: "purpose",
      label: "Purpose",
      value: (t) => t.tagline,
      render: (t) => (
        <>
          <p className="font-medium text-mist-100">{t.tagline}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-mist-500">{t.description}</p>
        </>
      ),
    },
    {
      id: "best-for",
      label: "Best for",
      value: (t) => profileFor(t.slug).bestFor,
      render: (t) => <p>{profileFor(t.slug).bestFor}</p>,
    },
    {
      id: "category",
      label: "Category",
      value: (t) => categoryNames[t.category] ?? t.category,
      render: (t) => (
        <Link href={`/categories/${t.category}`} className="text-signal-300 hover:text-phosphor-300">
          {categoryNames[t.category] ?? t.category}
        </Link>
      ),
    },
    {
      id: "difficulty",
      label: "Difficulty",
      value: (t) => t.difficulty,
      render: (t) => <DifficultyBadge difficulty={t.difficulty} />,
    },
    {
      id: "learn-when",
      label: "Learn it when",
      value: (t) => profileFor(t.slug).learnWhen,
      render: (t) => <p>{profileFor(t.slug).learnWhen}</p>,
    },
    {
      id: "strengths",
      label: "Strengths",
      value: (t) => profileFor(t.slug).strengths.join(" "),
      render: (t) => (
        <ul className="space-y-1.5">
          {profileFor(t.slug).strengths.map((s) => (
            <li key={s} className="flex gap-2">
              <span aria-hidden="true" className="mt-0.5 shrink-0 text-phosphor-400">+</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "limitations",
      label: "Limitations",
      value: (t) => profileFor(t.slug).limitations.join(" "),
      render: (t) => (
        <ul className="space-y-1.5">
          {profileFor(t.slug).limitations.map((s) => (
            <li key={s} className="flex gap-2">
              <span aria-hidden="true" className="mt-0.5 shrink-0 text-amber2-400">−</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "language",
      label: "Language",
      value: (t) => t.language,
      render: (t) => <span className="font-mono text-[13px]">{t.language}</span>,
    },
    {
      id: "license",
      label: "License",
      value: (t) => t.license,
      render: (t) => <span className="font-mono text-[13px]">{t.license}</span>,
    },
    {
      id: "platforms",
      label: "Platforms",
      value: (t) => [...t.platforms].sort().join(", "),
      render: (t) => (
        <span className="flex flex-wrap gap-1.5">
          {t.platforms.map((p) => (
            <span key={p} className="rounded-full border border-ink-600/80 bg-ink-900/60 px-2 py-0.5 font-mono text-[11px] text-mist-300">
              {p}
            </span>
          ))}
        </span>
      ),
    },
    {
      id: "stars",
      label: "GitHub stars",
      value: (t) => String(t.stars),
      render: (t) => (
        <span className="font-mono text-[13px]">
          ★ {formatStars(t.stars)}
          <span className="ml-1.5 text-mist-500">({t.stars.toLocaleString()})</span>
        </span>
      ),
    },
    {
      id: "featured",
      label: "Featured on HackAtlas",
      value: (t) => (t.featured ? "yes" : "no"),
      render: (t) =>
        t.featured ? (
          <span className="rounded-full bg-gradient-to-r from-phosphor-500/25 to-signal-400/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-phosphor-300">
            featured
          </span>
        ) : (
          <span className="text-mist-500">—</span>
        ),
    },
    {
      id: "install",
      label: "Install",
      value: (t) => t.install_command,
      render: (t) => (
        <div className="flex items-start gap-2">
          <code className="min-w-0 flex-1 break-all rounded-lg border border-ink-700/80 bg-ink-950/80 px-2.5 py-2 font-mono text-[12px] leading-relaxed text-phosphor-300">
            {t.install_command}
          </code>
          <CopyButton text={t.install_command} />
        </div>
      ),
    },
    {
      id: "usage",
      label: "Usage example",
      value: (t) => t.usage_example,
      render: (t) => (
        <div className="flex items-start gap-2">
          <code className="min-w-0 flex-1 break-all rounded-lg border border-ink-700/80 bg-ink-950/80 px-2.5 py-2 font-mono text-[12px] leading-relaxed text-mist-100">
            {t.usage_example}
          </code>
          <CopyButton text={t.usage_example} />
        </div>
      ),
    },
    {
      id: "links",
      label: "Links",
      value: (t) => t.slug,
      render: (t) => (
        <span className="flex flex-wrap gap-2">
          <Link
            href={`/tools/${t.slug}`}
            className="rounded-lg border border-phosphor-500/40 bg-phosphor-500/10 px-3 py-1.5 font-mono text-[12px] text-phosphor-300 transition hover:bg-phosphor-500/20"
          >
            Tool page →
          </Link>
          <a
            href={t.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-ink-600 bg-ink-800/80 px-3 py-1.5 font-mono text-[12px] text-mist-300 transition hover:border-phosphor-500/50 hover:text-phosphor-300"
          >
            GitHub ↗
          </a>
        </span>
      ),
    },
  ];

  const rowDiffers = (row: Row) =>
    selectedTools.length > 1 &&
    new Set(selectedTools.map((t) => row.value(t).trim().toLowerCase())).size > 1;

  const visibleRows = diffOnly ? rows.filter(rowDiffers) : rows;
  const full = selected.length >= MAX_TOOLS;

  return (
    <div>
      {/* ---------- Picker ---------- */}
      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-mist-100">
              Pick 2–3 tools
            </h3>
            <p className="mt-1 text-sm text-mist-500" aria-live="polite">
              {selected.length === 0
                ? "Search the catalog, or start from a preset below."
                : selected.length === 1
                  ? "One picked — add at least one more to compare."
                  : full
                    ? "Three picked — remove one to swap in another."
                    : "Comparing. Add a third, or share the link."}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={copyLink}
              disabled={selected.length === 0}
              className="btn-ghost px-4 py-2 text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {linkCopied ? "Link copied ✓" : "Copy share link"}
            </button>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => applySelection([])}
                className="btn-ghost px-4 py-2 text-[13px]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Selected chips */}
        {selectedTools.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Selected tools">
            {selectedTools.map((tool, i) => (
              <li
                key={tool.slug}
                className="flex items-center gap-1 rounded-full border border-phosphor-500/40 bg-phosphor-500/10 py-1 pl-3 pr-1.5"
              >
                <span className="font-mono text-[12px] font-semibold text-phosphor-300">
                  {tool.name}
                </span>
                <button
                  type="button"
                  onClick={() => moveTool(i, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${tool.name} left`}
                  className="rounded-full px-1.5 py-0.5 font-mono text-[12px] text-mist-300 transition hover:text-phosphor-300 disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => moveTool(i, 1)}
                  disabled={i === selectedTools.length - 1}
                  aria-label={`Move ${tool.name} right`}
                  className="rounded-full px-1.5 py-0.5 font-mono text-[12px] text-mist-300 transition hover:text-phosphor-300 disabled:opacity-30"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => removeTool(tool.slug)}
                  aria-label={`Remove ${tool.name} from comparison`}
                  className="rounded-full px-1.5 py-0.5 font-mono text-[12px] text-mist-300 transition hover:text-red-300"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Searchable picker */}
        <div className="relative mt-4">
          <label htmlFor="compare-picker" className="label">
            Add a tool
          </label>
          <input
            ref={inputRef}
            id="compare-picker"
            type="text"
            role="combobox"
            aria-expanded={pickerOpen && !full}
            aria-controls="compare-picker-list"
            aria-activedescendant={
              pickerOpen && suggestions[highlight]
                ? `compare-option-${suggestions[highlight].slug}`
                : undefined
            }
            autoComplete="off"
            disabled={full}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPickerOpen(true);
            }}
            onFocus={() => setPickerOpen(true)}
            onBlur={() => setTimeout(() => setPickerOpen(false), 150)}
            onKeyDown={onPickerKeyDown}
            placeholder={
              full ? "Maximum of 3 tools — remove one to swap" : "Search by name, job or category…"
            }
            className="input disabled:cursor-not-allowed disabled:opacity-50"
          />
          {pickerOpen && !full && (
            <ul
              id="compare-picker-list"
              role="listbox"
              aria-label="Tools you can add"
              className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-ink-600/80 bg-ink-900/95 p-1.5 shadow-lift backdrop-blur"
            >
              {suggestions.length === 0 ? (
                <li className="px-3 py-3 text-sm text-mist-500">
                  No catalog tool matches “{query}”.
                </li>
              ) : (
                suggestions.map((tool, i) => (
                  <li key={tool.slug} role="presentation">
                    <button
                      type="button"
                      id={`compare-option-${tool.slug}`}
                      role="option"
                      aria-selected={i === highlight}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => addTool(tool.slug)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        i === highlight ? "bg-phosphor-500/10" : ""
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-display text-sm font-bold text-mist-100">
                          {tool.name}
                        </span>
                        <span className="block truncate text-[13px] text-mist-500">
                          {tool.tagline}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="hidden font-mono text-[11px] text-mist-500 sm:inline">
                          {categoryNames[tool.category] ?? tool.category}
                        </span>
                        <DifficultyBadge difficulty={tool.difficulty} />
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {/* Presets */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist-500">
            Presets
          </span>
          {PRESETS.filter((p) => p.slugs.every((s) => validSlugs.has(s))).map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applySelection(preset.slugs)}
              className="rounded-full border border-ink-600/80 bg-ink-900/60 px-3 py-1 font-mono text-[12px] text-mist-300 transition hover:border-phosphor-500/50 hover:text-phosphor-300"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- States + table ---------- */}
      {selectedTools.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-ink-600/80 bg-ink-900/40 px-6 py-14 text-center">
          <p className="font-mono text-sm text-phosphor-300">$ diff --tools &lt;pick-two&gt;</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist-300">
            No tools picked yet. Choose any two or three from the catalog and
            they will line up here — purpose, difficulty, platforms, install
            commands, strengths, limitations, and who each one is best for.
            No crowned winner: the differences are the point.
          </p>
        </div>
      ) : selectedTools.length === 1 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-ink-600/80 bg-ink-900/40 px-6 py-10 text-center">
          <p className="font-display text-lg font-bold text-mist-100">
            {selectedTools[0].name} is in the ring alone.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-mist-300">
            Add one or two more tools above to see them side by side — or read{" "}
            <Link href={`/tools/${selectedTools[0].slug}`} className="text-phosphor-300 hover:underline">
              the {selectedTools[0].name} tool page
            </Link>{" "}
            in the meantime.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[12px] text-mist-500" aria-live="polite">
              {selectedTools.map((t) => t.name).join("  ·  ")} — rows marked{" "}
              <span className="text-amber2-400">Δ differs</span> are where they diverge.
            </p>
            <label className="flex cursor-pointer items-center gap-2 font-mono text-[12px] text-mist-300">
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="h-4 w-4 rounded border-ink-600 bg-ink-900 accent-[#17e06e]"
              />
              Differences only
            </label>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-ink-700/80 bg-ink-850/60 shadow-card backdrop-blur">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm text-mist-300">
              <caption className="sr-only">
                Side-by-side comparison of {selectedTools.map((t) => t.name).join(", ")}
              </caption>
              <thead>
                <tr className="border-b border-ink-700/80 bg-ink-900/70">
                  <th scope="col" className="sticky left-0 z-10 w-36 min-w-36 bg-ink-900 px-4 py-4 align-bottom font-mono text-[11px] uppercase tracking-[0.2em] text-mist-500">
                    Dimension
                  </th>
                  {selectedTools.map((tool) => (
                    <th key={tool.slug} scope="col" className="min-w-56 px-4 py-4 align-bottom">
                      <Link
                        href={`/tools/${tool.slug}`}
                        className="font-display text-xl font-bold tracking-tight text-mist-100 transition hover:text-phosphor-300"
                      >
                        {tool.name}
                      </Link>
                      <span className="mt-1 block font-mono text-[11px] font-normal text-mist-500">
                        {categoryNames[tool.category] ?? tool.category} · ★ {formatStars(tool.stars)}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const differs = rowDiffers(row);
                  return (
                    <tr
                      key={row.id}
                      className={`border-b border-ink-700/50 align-top last:border-0 ${
                        differs ? "bg-amber2-500/[0.035]" : ""
                      }`}
                    >
                      <th
                        scope="row"
                        className={`sticky left-0 z-10 px-4 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.18em] ${
                          differs
                            ? "border-l-2 border-l-amber2-500/70 bg-ink-900 text-amber2-300"
                            : "bg-ink-900 text-mist-500"
                        }`}
                      >
                        {row.label}
                        {differs && (
                          <span className="mt-1 block text-[10px] normal-case tracking-normal text-amber2-400">
                            Δ differs
                          </span>
                        )}
                      </th>
                      {selectedTools.map((tool) => (
                        <td key={tool.slug} className="px-4 py-4 leading-relaxed">
                          {row.render(tool)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {visibleRows.length === 0 && (
                  <tr>
                    <td colSpan={selectedTools.length + 1} className="px-4 py-10 text-center text-mist-500">
                      These tools match on every tracked dimension. Untick
                      “Differences only” to see the full table.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-mist-500">
            Stars and “featured” describe popularity and curation, not fitness
            for your job. Read the <em>Best for</em> and <em>Limitations</em>{" "}
            rows first — and only ever run these tools against systems you own
            or are authorised to test.
          </p>
        </div>
      )}
    </div>
  );
}
