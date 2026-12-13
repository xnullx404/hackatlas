import type { Metadata } from "next";
import Link from "next/link";
import IntelligenceExplorer, {
  type ActivityRow,
} from "@/components/intelligence/IntelligenceExplorer";
import StatusPill from "@/components/intelligence/StatusPill";
import { StarIcon } from "@/components/icons";
import { getCategories, getTools } from "@/lib/data";
import { getAllRepoIntel } from "@/lib/github";
import {
  STATUS_META,
  STATUS_ORDER,
  computeTrending,
  formatDate,
  formatRelativeTime,
  summarizeIntelligence,
  type RepositorySnapshot,
} from "@/lib/intelligence";
import { createPublicClient } from "@/lib/supabase/public";
import { formatStars } from "@/lib/types";

/**
 * HackAtlas Intelligence Center.
 *
 * Server component: catalog from Supabase/seed, live repo signal from the
 * GitHub API (cached 6h in src/lib/github.ts), snapshot history from
 * `repository_snapshots` when that table exists. Every figure is real or
 * explicitly labelled as catalog fallback — "Trending" only appears once
 * snapshot history (≥2 snapshots spanning ≥7 days per repo) supports it.
 */

// Regenerate at most every 6 hours, matching the GitHub fetch cache.
export const revalidate = 21600;

export const metadata: Metadata = {
  title: "Intelligence Center",
  description:
    "Live repository intelligence for every tool in the HackAtlas catalog: maintenance status, recent activity, most-starred projects and ecosystem distribution, straight from the GitHub API.",
};

async function getSnapshots(): Promise<RepositorySnapshot[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("repository_snapshots")
      .select("tool_slug, stars, forks, open_issues, pushed_at, archived, captured_at")
      .order("captured_at", { ascending: false })
      .limit(1000);
    if (error || !data) return [];
    return data as RepositorySnapshot[];
  } catch {
    // Pre-migration (table missing) or demo mode: trending simply stays off.
    return [];
  }
}

export default async function IntelligencePage() {
  const now = new Date();
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const [intelBySlug, snapshots] = await Promise.all([
    getAllRepoIntel(tools),
    getSnapshots(),
  ]);

  const summary = summarizeIntelligence(tools, categories, intelBySlug, now);
  const trending = computeTrending(snapshots);
  const categoryName = new Map(categories.map((c) => [c.slug, c.name]));
  const toolBySlug = new Map(tools.map((t) => [t.slug, t]));

  const activityRows: ActivityRow[] = summary.activity.map((row) => ({
    slug: row.tool.slug,
    name: row.tool.name,
    category: row.tool.category,
    categoryName: categoryName.get(row.tool.category) ?? row.tool.category,
    stars: row.effectiveStars,
    starsSource: row.starsSource,
    language: row.intel?.language ?? row.tool.language,
    pushedAt: row.intel?.pushedAt ?? null,
    relativePush: formatRelativeTime(row.intel?.pushedAt ?? null, now),
    status: row.status,
  }));

  const generatedAt = now.toISOString();
  const stats: { label: string; value: string; hint: string }[] = [
    {
      label: "Indexed tools",
      value: String(summary.indexedTools),
      hint: `across ${summary.categoryDistribution.length} categories`,
    },
    {
      label: "Total stars",
      value: summary.totalStars.toLocaleString(),
      hint: summary.totalStarsSource,
    },
    {
      label: "Active repos",
      value: String(summary.healthCounts.active),
      hint: "pushed within 30 days",
    },
    {
      label: "Recently updated",
      value: String(summary.healthCounts["recently-updated"]),
      hint: "last push 31–90 days ago",
    },
    {
      label: "Archived repos",
      value: String(summary.healthCounts.archived),
      hint: "read-only on GitHub",
    },
    {
      label: "Live coverage",
      value: `${summary.liveCount}/${summary.indexedTools}`,
      hint:
        summary.liveCount === 0
          ? "GitHub unreachable — catalog data shown"
          : "repos answered by GitHub",
    },
  ];

  const maxHealth = Math.max(1, ...STATUS_ORDER.map((s) => summary.healthCounts[s]));

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div aria-hidden="true" className="bg-topo pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative">
        <header>
          <p className="eyebrow animate-rise">$ ./hackatlas --intelligence</p>
          <h1
            className="heading animate-rise mt-2 text-4xl sm:text-5xl"
            style={{ animationDelay: "60ms" }}
          >
            HACKATLAS <span className="text-gradient">INTELLIGENCE</span>
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-mist-300">
            Live repository signal for every tool in the catalog — maintenance
            status, recent activity and ecosystem shape, pulled from the
            GitHub API. Figures are real or labelled as catalog fallback;
            nothing on this page is estimated or invented.
          </p>
          <p className="mt-3 font-mono text-xs text-mist-500">
            {summary.liveCount > 0 ? (
              <>
                last sync: page generated {formatDate(generatedAt)},{" "}
                {now.toUTCString().slice(17, 25)} UTC · GitHub responses
                cached up to 6h, so repo data may be up to 6h old
              </>
            ) : (
              <>
                live GitHub data unavailable on this render · page generated{" "}
                {formatDate(generatedAt)} · showing catalog data with honest
                labels
              </>
            )}
          </p>
        </header>

        {summary.indexedTools === 0 ? (
          <div className="glass mt-10 rounded-3xl px-6 py-14 text-center">
            <p className="font-mono text-sm text-mist-300">
              The catalog is empty — no tools indexed yet.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-mist-500">
              Intelligence will populate as soon as tools are added to the
              catalog.
            </p>
            <Link href="/tools" className="btn-ghost mt-6 text-xs">
              browse tools
            </Link>
          </div>
        ) : (
          <>
            {/* Headline stats — real figures only, sources labelled */}
            <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {stats.map((stat) => (
                <div key={stat.label} className="glass rounded-2xl px-4 py-4">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist-500">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold tracking-tight text-mist-100">
                    {stat.value}
                  </dd>
                  <dd className="mt-1 text-[11px] leading-snug text-mist-500">
                    {stat.hint}
                  </dd>
                </div>
              ))}
            </dl>

            {/* A) Repository Activity + D) Ecosystem distribution */}
            <div className="mt-6">
              <IntelligenceExplorer
                activity={activityRows}
                distribution={summary.categoryDistribution}
                liveCount={summary.liveCount}
                indexedTools={summary.indexedTools}
              />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {/* B) Most Starred (+ Trending only with real snapshot history) */}
              <section
                aria-labelledby="intel-starred-heading"
                className="glass rounded-3xl p-6"
              >
                <p className="eyebrow">B / starboard</p>
                <h2 id="intel-starred-heading" className="heading mt-2 text-2xl">
                  Most Starred
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-mist-500">
                  Ranked by {summary.liveCount > 0 ? "live GitHub stars where available, catalog values otherwise" : "catalog star counts (live data unavailable)"}.
                </p>

                {trending.length > 0 && (
                  <div className="mt-5 rounded-2xl border border-phosphor-500/30 bg-phosphor-500/5 p-4">
                    <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-phosphor-300">
                      Trending — measured star growth
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-mist-500">
                      From recorded daily snapshots (≥2 snapshots spanning ≥7
                      days per repo). Not an estimate.
                    </p>
                    <ul className="mt-3 space-y-2">
                      {trending.slice(0, 5).map((entry) => {
                        const tool = toolBySlug.get(entry.slug);
                        if (!tool) return null;
                        return (
                          <li key={entry.slug} className="flex items-baseline justify-between gap-3">
                            <Link
                              href={`/tools/${entry.slug}`}
                              className="truncate font-display font-bold tracking-tight text-mist-100 transition hover:text-phosphor-300"
                            >
                              {tool.name}
                            </Link>
                            <span className="shrink-0 font-mono text-xs text-phosphor-300">
                              {entry.starGrowth >= 0 ? "+" : ""}
                              {entry.starGrowth.toLocaleString()} stars /{" "}
                              {entry.spanDays}d ({entry.starsPerWeek >= 0 ? "+" : ""}
                              {entry.starsPerWeek}/wk)
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <ol className="mt-4 divide-y divide-ink-700/60">
                  {summary.mostStarred.slice(0, 8).map((row, i) => (
                    <li key={row.tool.slug}>
                      <Link
                        href={`/tools/${row.tool.slug}`}
                        className="group flex items-center gap-4 rounded-lg px-2 py-3 transition hover:bg-ink-800/50"
                      >
                        <span className="w-6 shrink-0 font-mono text-sm text-mist-700">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display font-bold tracking-tight text-mist-100 transition group-hover:text-phosphor-300">
                            {row.tool.name}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] text-mist-500">
                            {categoryName.get(row.tool.category) ?? row.tool.category}
                            {row.starsSource === "catalog" && summary.liveCount > 0
                              ? " · catalog stars"
                              : ""}
                          </span>
                        </span>
                        <StatusPill status={row.status} className="hidden sm:inline-flex" />
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm font-semibold text-amber2-400">
                          <StarIcon className="h-3.5 w-3.5" />
                          {formatStars(row.effectiveStars)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>

              {/* C) Project Health + methodology */}
              <section
                aria-labelledby="intel-health-heading"
                className="glass rounded-3xl p-6"
              >
                <p className="eyebrow">C / project health</p>
                <h2 id="intel-health-heading" className="heading mt-2 text-2xl">
                  Maintenance overview
                </h2>

                <ul className="mt-5 space-y-3">
                  {STATUS_ORDER.map((status) => {
                    const count = summary.healthCounts[status];
                    return (
                      <li key={status}>
                        <div className="flex items-center justify-between gap-3">
                          <StatusPill status={status} />
                          <span className="font-mono text-sm text-mist-100">
                            {count}
                            <span className="ml-2 text-xs text-mist-500">
                              {summary.indexedTools > 0
                                ? `${Math.round((count / summary.indexedTools) * 100)}%`
                                : ""}
                            </span>
                          </span>
                        </div>
                        <div
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-700/70"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-phosphor-500 to-signal-400 transition-[width] duration-500"
                            style={{ width: `${(count / maxHealth) * 100}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 rounded-2xl border border-ink-700/80 bg-ink-900/50 p-4">
                  <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-mist-300">
                    How status is classified
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-mist-500">
                    {STATUS_ORDER.map((status) => (
                      <li key={status}>
                        <span className="font-mono text-[13px] text-mist-100">
                          {STATUS_META[status].label}
                        </span>{" "}
                        — {STATUS_META[status].description}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm leading-relaxed text-mist-500">
                    Classification uses last-push recency only. A mature,
                    stable tool may need few commits, so “Low Recent
                    Activity” does not mean abandoned or unsafe — and
                    “Active” is not an endorsement. Repos are never
                    classified without live data; they show as Unknown.
                  </p>
                </div>
              </section>
            </div>

            {/* E) Recently Discovered */}
            <section
              aria-labelledby="intel-discovered-heading"
              className="glass mt-6 rounded-3xl p-6"
            >
              <p className="eyebrow">E / recently discovered</p>
              <h2 id="intel-discovered-heading" className="heading mt-2 text-2xl">
                {summary.recentlyDiscoveredIsFallback
                  ? "Featured in the catalog"
                  : "Newest additions"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist-500">
                {summary.recentlyDiscoveredIsFallback
                  ? "The catalog does not record discovery dates yet, so these are featured tools rather than a claim about what is new. This section switches to true newest-first once catalog creation dates exist."
                  : "Newest tools in the catalog by the date they were added."}
              </p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {summary.recentlyDiscovered.map((row) => (
                  <li key={row.tool.slug}>
                    <Link
                      href={`/tools/${row.tool.slug}`}
                      className="card-sheen group block h-full rounded-2xl border border-ink-700/80 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-5 shadow-card backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-phosphor-500/50 hover:shadow-lift"
                    >
                      <span className="relative flex items-start justify-between gap-3">
                        <span className="font-display text-lg font-bold tracking-tight text-mist-100 transition group-hover:text-phosphor-300">
                          {row.tool.name}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber2-500/30 bg-amber2-500/10 px-2 py-0.5 font-mono text-[12px] font-semibold text-amber2-400">
                          <StarIcon className="h-3 w-3" />
                          {formatStars(row.effectiveStars)}
                        </span>
                      </span>
                      <span className="relative mt-2 line-clamp-2 block text-sm leading-relaxed text-mist-500">
                        {row.tool.tagline}
                      </span>
                      <span className="relative mt-4 flex flex-wrap items-center gap-2">
                        <StatusPill status={row.status} />
                        <span className="font-mono text-[11px] text-mist-500">
                          {categoryName.get(row.tool.category) ?? row.tool.category}
                          {!summary.recentlyDiscoveredIsFallback && row.tool.created_at
                            ? ` · added ${formatDate(row.tool.created_at)}`
                            : row.tool.featured
                              ? " · featured"
                              : ""}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <p className="mt-6 font-mono text-[11px] leading-relaxed text-mist-700">
              Source: GitHub public API (cached up to 6h)
              {snapshots.length > 0
                ? ` · ${snapshots.length} recorded snapshots power the growth figures`
                : " · daily snapshots are recorded once the snapshot cron is enabled; star-growth trending activates after ≥7 days of history"}
              . Catalog fallback values are labelled wherever they appear.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
