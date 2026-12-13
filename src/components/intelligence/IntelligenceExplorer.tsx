"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StatusPill from "@/components/intelligence/StatusPill";
import { StarIcon } from "@/components/icons";
import type {
  CategoryDistribution,
  MaintenanceStatus,
} from "@/lib/intelligence";
import { formatStars } from "@/lib/types";

/** Serializable activity row passed from the server component. */
export interface ActivityRow {
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  stars: number;
  starsSource: "github" | "catalog";
  language: string | null;
  pushedAt: string | null;
  relativePush: string | null;
  status: MaintenanceStatus;
}

const PAGE_SIZE = 12;

/**
 * Repository Activity (A) + Ecosystem distribution (D) as one client island:
 * clicking a category bar (or chip) filters the activity list. All data is
 * computed on the server; this component only holds filter state.
 */
export default function IntelligenceExplorer({
  activity,
  distribution,
  liveCount,
  indexedTools,
}: {
  activity: ActivityRow[];
  distribution: CategoryDistribution[];
  liveCount: number;
  indexedTools: number;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(
    () =>
      selected
        ? activity.filter((row) => row.category === selected)
        : activity,
    [activity, selected],
  );
  const visible = expanded ? filtered : filtered.slice(0, PAGE_SIZE);
  const maxCount = Math.max(1, ...distribution.map((c) => c.count));

  function toggleCategory(slug: string | null) {
    setSelected((current) => (current === slug ? null : slug));
    setExpanded(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* A) Repository Activity */}
      <section
        aria-labelledby="intel-activity-heading"
        className="glass rounded-3xl p-6 lg:col-span-2"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="eyebrow">A / repository activity</p>
            <h2
              id="intel-activity-heading"
              className="heading mt-2 text-2xl"
            >
              Recently updated repositories
            </h2>
          </div>
          <p className="font-mono text-xs text-mist-500">
            {liveCount > 0
              ? `live data for ${liveCount}/${indexedTools} repos`
              : "live data unavailable"}
          </p>
        </div>

        <div
          className="mt-5 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter activity by category"
        >
          <button
            type="button"
            aria-pressed={selected === null}
            onClick={() => toggleCategory(null)}
            className={`rounded-full border px-3 py-1 font-mono text-xs transition ${
              selected === null
                ? "border-phosphor-500/60 bg-phosphor-500/15 text-phosphor-300"
                : "border-ink-600/80 bg-ink-900/60 text-mist-500 hover:border-phosphor-500/40 hover:text-mist-100"
            }`}
          >
            all categories
          </button>
          {distribution.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              aria-pressed={selected === cat.slug}
              onClick={() => toggleCategory(cat.slug)}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition ${
                selected === cat.slug
                  ? "border-phosphor-500/60 bg-phosphor-500/15 text-phosphor-300"
                  : "border-ink-600/80 bg-ink-900/60 text-mist-500 hover:border-phosphor-500/40 hover:text-mist-100"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {activity.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-ink-600/80 bg-ink-900/50 px-5 py-8 text-center">
            <p className="font-mono text-sm text-mist-300">
              No live repository activity available right now.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-mist-500">
              GitHub could not be reached (or rate-limited this server), so
              last-push dates are unknown. Catalog data below is unaffected —
              activity will reappear on the next successful sync.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-ink-600/80 bg-ink-900/50 px-5 py-8 text-center text-sm text-mist-500">
            No repositories with live activity data in this category yet.
          </p>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-ink-700/60">
              {visible.map((row) => (
                <li key={row.slug}>
                  <Link
                    href={`/tools/${row.slug}`}
                    className="group flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg px-2 py-3 transition hover:bg-ink-800/50"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display font-bold tracking-tight text-mist-100 transition group-hover:text-phosphor-300">
                        {row.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-mist-500">
                        {row.categoryName}
                        {row.language ? ` · ${row.language}` : ""}
                      </span>
                    </span>
                    <span
                      className="inline-flex items-center gap-1 font-mono text-xs text-amber2-400"
                      title={
                        row.starsSource === "github"
                          ? "Stars live from GitHub (cached up to 6h)"
                          : "Catalog star count — live data unavailable for this repo"
                      }
                    >
                      <StarIcon className="h-3 w-3" />
                      {formatStars(row.stars)}
                    </span>
                    <span className="w-24 text-right font-mono text-xs text-mist-500">
                      {row.relativePush ? (
                        <time dateTime={row.pushedAt ?? undefined}>
                          {row.relativePush}
                        </time>
                      ) : (
                        "unknown"
                      )}
                    </span>
                    <StatusPill status={row.status} />
                  </Link>
                </li>
              ))}
            </ul>
            {filtered.length > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="btn-ghost mt-4 w-full text-xs"
              >
                {expanded
                  ? "show fewer"
                  : `show all ${filtered.length} repositories`}
              </button>
            )}
          </>
        )}
      </section>

      {/* D) Ecosystem distribution */}
      <section
        aria-labelledby="intel-ecosystem-heading"
        className="glass rounded-3xl p-6"
      >
        <p className="eyebrow">D / ecosystem</p>
        <h2 id="intel-ecosystem-heading" className="heading mt-2 text-2xl">
          Category distribution
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mist-500">
          Indexed tools per territory. Select a category to filter the
          activity list.
        </p>

        <ul className="mt-5 space-y-1.5">
          {distribution.map((cat) => {
            const isSelected = selected === cat.slug;
            return (
              <li key={cat.slug}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleCategory(cat.slug)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                    isSelected
                      ? "border-phosphor-500/50 bg-phosphor-500/10"
                      : "border-transparent hover:border-ink-600/80 hover:bg-ink-800/50"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="flex items-center gap-2 text-sm text-mist-100">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </span>
                    <span className="font-mono text-xs text-mist-500">
                      {cat.count} · {Math.round(cat.share * 100)}%
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink-700/70"
                  >
                    <span
                      className="block h-full rounded-full transition-[width] duration-500"
                      style={{
                        width: `${(cat.count / maxCount) * 100}%`,
                        backgroundColor: cat.color,
                        opacity: selected && !isSelected ? 0.35 : 1,
                      }}
                    />
                  </span>
                  <span className="mt-1.5 block font-mono text-[11px] text-mist-700">
                    {formatStars(cat.stars)} stars in category
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {selected && (
          <button
            type="button"
            onClick={() => toggleCategory(null)}
            className="btn-ghost mt-4 w-full text-xs"
          >
            clear category filter
          </button>
        )}
      </section>
    </div>
  );
}
