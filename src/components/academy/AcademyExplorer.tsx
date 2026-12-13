"use client";

/**
 * Command Academy explorer: client-side search + category/difficulty
 * filters over the static corpus in src/lib/academy.ts. Entries expand
 * in place; nothing executes — examples are synthetic and copyable for
 * study in your own lab.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import CopyButton from "@/components/CopyButton";
import {
  ACADEMY_CATEGORIES,
  ACADEMY_ENTRIES,
  type AcademyCategory,
  type AcademyDifficulty,
  type AcademyEntry,
} from "@/lib/academy";

const DIFFICULTIES: AcademyDifficulty[] = ["Beginner", "Intermediate", "Advanced"];

const DIFFICULTY_STYLES: Record<AcademyDifficulty, string> = {
  Beginner: "border-phosphor-500/40 bg-phosphor-500/10 text-phosphor-300",
  Intermediate: "border-amber2-500/40 bg-amber2-500/10 text-amber2-400",
  Advanced: "border-red-500/40 bg-red-500/10 text-red-300",
};

function matches(entry: AcademyEntry, q: string): boolean {
  if (!q) return true;
  const haystack = [
    entry.command,
    entry.title,
    entry.summary,
    entry.category,
    entry.difficulty,
    entry.example,
    entry.tags.join(" "),
    entry.args.map(([token, meaning]) => `${token} ${meaning}`).join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function EntryCard({
  entry,
  open,
  onToggle,
}: {
  entry: AcademyEntry;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = `academy-panel-${entry.id}`;
  return (
    <article className="glass overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-phosphor-500/[0.04] sm:px-6"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <code className="rounded-md border border-ink-600/80 bg-ink-950/80 px-2 py-0.5 font-mono text-[13px] font-semibold text-phosphor-300">
              $ {entry.command}
            </code>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[11px] ${DIFFICULTY_STYLES[entry.difficulty]}`}
            >
              {entry.difficulty}
            </span>
            <span className="rounded-full border border-ink-600/80 bg-ink-900/60 px-2 py-0.5 font-mono text-[11px] text-mist-500">
              {entry.category}
            </span>
          </span>
          <span className="mt-2 block font-display text-base font-bold text-mist-100 sm:text-lg">
            {entry.title}
          </span>
          {!open && (
            <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-mist-500">
              {entry.summary}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className={`mt-1 shrink-0 font-mono text-lg text-phosphor-300 transition-transform duration-200 motion-reduce:transition-none ${
            open ? "rotate-45" : ""
          }`}
        >
          +
        </span>
      </button>

      {open && (
        <div id={panelId} className="border-t border-ink-700/60 px-5 py-5 sm:px-6">
          <p className="max-w-3xl text-sm leading-relaxed text-mist-300">{entry.summary}</p>

          <h4 className="label mt-6">Syntax</h4>
          <code className="block overflow-x-auto whitespace-nowrap rounded-xl border border-ink-700/80 bg-ink-950/80 px-4 py-3 font-mono text-[13px] text-signal-300">
            {entry.syntax}
          </code>

          <h4 className="label mt-6">Argument breakdown</h4>
          <dl className="overflow-hidden rounded-xl border border-ink-700/80">
            {entry.args.map(([token, meaning], i) => (
              <div
                key={`${token}-${i}`}
                className={`grid gap-1 px-4 py-3 sm:grid-cols-[minmax(10rem,16rem)_1fr] sm:gap-4 ${
                  i % 2 === 0 ? "bg-ink-900/60" : "bg-ink-900/30"
                }`}
              >
                <dt>
                  <code className="break-all font-mono text-[13px] font-semibold text-phosphor-300">
                    {token}
                  </code>
                </dt>
                <dd className="text-sm leading-relaxed text-mist-300">{meaning}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex items-center justify-between gap-3">
            <h4 className="label mb-0">Synthetic example</h4>
            <CopyButton text={entry.example} />
          </div>
          <div className="overflow-hidden rounded-xl border border-ink-700/80 bg-ink-950/90">
            <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
              <code>
                <span className="mr-2 select-none font-semibold text-phosphor-400">$</span>
                <span className="text-mist-100">{entry.example}</span>
              </code>
            </pre>
            <pre
              aria-label={`Example output for ${entry.command}`}
              className="overflow-x-auto border-t border-ink-700/60 bg-ink-900/50 px-4 py-3 font-mono text-[12px] leading-relaxed text-mist-500"
            >
              {entry.exampleOutput}
            </pre>
          </div>
          <p className="mt-2 font-mono text-[11px] text-mist-700">
            Invented hosts, users and files — output shape is real, data is not.
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-amber2-500/25 bg-amber2-500/[0.04] px-4 py-4">
              <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber2-400">
                Common mistakes
              </h4>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-mist-300">
                {entry.mistakes.map((m) => (
                  <li key={m} className="flex gap-2">
                    <span aria-hidden="true" className="shrink-0 text-amber2-400">!</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-phosphor-500/25 bg-phosphor-500/[0.04] px-4 py-4">
              <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-phosphor-300">
                Safety
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-mist-300">{entry.safety}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={entry.docs.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-ink-600 bg-ink-800/80 px-3 py-1.5 font-mono text-[12px] text-mist-300 transition hover:border-phosphor-500/50 hover:text-phosphor-300"
            >
              Official docs: {entry.docs.label} ↗
            </a>
            <span className="flex flex-wrap gap-1.5" aria-label="Tags">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-ink-700/80 px-2 py-0.5 font-mono text-[11px] text-mist-700"
                >
                  #{tag}
                </span>
              ))}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}

export default function AcademyExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<AcademyCategory | "All">("All");
  const [difficulty, setDifficulty] = useState<AcademyDifficulty | "All">("All");
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set([ACADEMY_ENTRIES[0].id]),
  );
  const searchRef = useRef<HTMLInputElement>(null);

  /* Press "/" anywhere (outside a field) to jump to search. */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const map = new Map<AcademyCategory, number>();
    for (const e of ACADEMY_ENTRIES) map.set(e.category, (map.get(e.category) ?? 0) + 1);
    return map;
  }, []);

  const results = useMemo(
    () =>
      ACADEMY_ENTRIES.filter(
        (e) =>
          (category === "All" || e.category === category) &&
          (difficulty === "All" || e.difficulty === difficulty) &&
          matches(e, query.trim()),
      ),
    [query, category, difficulty],
  );

  const grouped = useMemo(() => {
    const groups: { category: AcademyCategory; entries: AcademyEntry[] }[] = [];
    for (const cat of ACADEMY_CATEGORIES) {
      const entries = results.filter((e) => e.category === cat);
      if (entries.length > 0) groups.push({ category: cat, entries });
    }
    return groups;
  }, [results]);

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setQuery("");
    setCategory("All");
    setDifficulty("All");
    searchRef.current?.focus();
  }

  const filtering = query.trim() !== "" || category !== "All" || difficulty !== "All";

  return (
    <div>
      <div className="glass rounded-2xl p-5 sm:p-6">
        <label htmlFor="academy-search" className="label">
          Search {ACADEMY_ENTRIES.length} commands — try “dns”, “logs”, “firewall”, “-r”
        </label>
        <div className="relative">
          <input
            ref={searchRef}
            id="academy-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands, flags, jobs…  ( / )"
            autoComplete="off"
            className="input pr-20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg border border-ink-600 bg-ink-800/80 px-2.5 py-1 font-mono text-[11px] text-mist-300 transition hover:text-phosphor-300"
            >
              clear
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {(["All", ...ACADEMY_CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            const count = cat === "All" ? ACADEMY_ENTRIES.length : counts.get(cat) ?? 0;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1.5 font-mono text-[12px] transition ${
                  active
                    ? "border-phosphor-500/60 bg-phosphor-500/15 text-phosphor-300"
                    : "border-ink-600/80 bg-ink-900/60 text-mist-300 hover:border-phosphor-500/50 hover:text-phosphor-300"
                }`}
              >
                {cat} <span className="text-mist-700">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by difficulty">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist-700">
            Level
          </span>
          {(["All", ...DIFFICULTIES] as const).map((level) => {
            const active = difficulty === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                onClick={() => setDifficulty(level)}
                className={`rounded-full border px-3 py-1 font-mono text-[12px] transition ${
                  active
                    ? "border-signal-400/60 bg-signal-400/15 text-signal-300"
                    : "border-ink-600/80 bg-ink-900/60 text-mist-300 hover:border-signal-400/50 hover:text-signal-300"
                }`}
              >
                {level}
              </button>
            );
          })}
          <span className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => setOpenIds(new Set(results.map((e) => e.id)))}
              className="rounded-lg border border-ink-600 bg-ink-800/80 px-3 py-1 font-mono text-[11px] text-mist-300 transition hover:text-phosphor-300"
            >
              Expand shown
            </button>
            <button
              type="button"
              onClick={() => setOpenIds(new Set())}
              className="rounded-lg border border-ink-600 bg-ink-800/80 px-3 py-1 font-mono text-[11px] text-mist-300 transition hover:text-phosphor-300"
            >
              Collapse all
            </button>
          </span>
        </div>
      </div>

      <p className="mt-5 font-mono text-[12px] text-mist-500" aria-live="polite">
        {results.length} of {ACADEMY_ENTRIES.length} commands
        {filtering ? " match your filters" : " — start anywhere, or follow the category order"}
      </p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-ink-600/80 bg-ink-900/40 px-6 py-14 text-center">
          <p className="font-mono text-sm text-phosphor-300">$ man {query.trim() || "…"}</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist-300">
            No Academy entry matches that combination. Try a job word
            (“logs”, “disk”, “dns”) instead of a flag, or clear the filters
            and browse by category.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary mt-6">
            Clear search and filters
          </button>
        </div>
      ) : (
        grouped.map((group) => (
          <section key={group.category} aria-labelledby={`academy-${group.category.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="mt-10">
            <div className="flex flex-wrap items-baseline gap-3">
              <h3
                id={`academy-${group.category.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                className="heading text-2xl"
              >
                {group.category}
              </h3>
              <span className="font-mono text-[12px] text-mist-700">
                {group.entries.length} command{group.entries.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {group.entries.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  open={openIds.has(entry.id)}
                  onToggle={() => toggle(entry.id)}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
