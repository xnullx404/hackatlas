import Link from "next/link";
import StatusPill from "@/components/intelligence/StatusPill";
import { GithubIcon, StarIcon, WarningIcon } from "@/components/icons";
import { getRepoIntel } from "@/lib/github";
import {
  classifyMaintenance,
  formatDate,
  formatRelativeTime,
  type RepositorySnapshot,
} from "@/lib/intelligence";
import { createPublicClient } from "@/lib/supabase/public";
import { formatStars, type Tool } from "@/lib/types";

/**
 * Repository Intelligence section for a tool page (server component).
 *
 * Live fields come from the GitHub API via src/lib/github.ts (cached 6h).
 * When GitHub is unreachable/rate-limited, catalog values are shown with an
 * explicit "live data unavailable" note — nothing is invented. The activity
 * timeline renders only when snapshot rows exist in `repository_snapshots`
 * (see supabase/migration-intelligence.sql); pre-migration or in demo mode
 * the query fails/absent and the timeline is omitted gracefully.
 */

async function getSnapshots(slug: string): Promise<RepositorySnapshot[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("repository_snapshots")
      .select("tool_slug, stars, forks, open_issues, pushed_at, archived, captured_at")
      .eq("tool_slug", slug)
      .order("captured_at", { ascending: true })
      .limit(365);
    if (error || !data) return [];
    return data as RepositorySnapshot[];
  } catch {
    return [];
  }
}

function SnapshotTimeline({ snapshots }: { snapshots: RepositorySnapshot[] }) {
  const withStars = snapshots.filter((s) => s.stars !== null);
  const first = snapshots[0];
  const last = snapshots[snapshots.length - 1];

  // Hand-rolled SVG sparkline of stars over time (only with ≥2 points).
  let sparkline: React.ReactNode = null;
  if (withStars.length >= 2) {
    const width = 560;
    const height = 96;
    const pad = 6;
    const times = withStars.map((s) => Date.parse(s.captured_at));
    const stars = withStars.map((s) => s.stars ?? 0);
    const minT = Math.min(...times);
    const maxT = Math.max(...times);
    const minS = Math.min(...stars);
    const maxS = Math.max(...stars);
    const spanT = Math.max(1, maxT - minT);
    const spanS = Math.max(1, maxS - minS);
    const points = withStars
      .map((s) => {
        const x = pad + ((Date.parse(s.captured_at) - minT) / spanT) * (width - pad * 2);
        const y =
          height - pad - (((s.stars ?? 0) - minS) / spanS) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    sparkline = (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-3 h-24 w-full"
        role="img"
        aria-label={`Star history from ${formatDate(first.captured_at)} to ${formatDate(last.captured_at)}: ${withStars[0].stars?.toLocaleString()} to ${withStars[withStars.length - 1].stars?.toLocaleString()} stars`}
        preserveAspectRatio="none"
      >
        <polyline
          points={points}
          fill="none"
          stroke="#3dff8f"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  const growth =
    withStars.length >= 2
      ? (withStars[withStars.length - 1].stars ?? 0) - (withStars[0].stars ?? 0)
      : null;

  return (
    <div className="mt-6 rounded-2xl border border-ink-700/80 bg-ink-900/50 p-5">
      <p className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-mist-500">
        <span>Recorded activity</span>
        <span className="normal-case tracking-normal">
          {snapshots.length} snapshot{snapshots.length === 1 ? "" : "s"} ·{" "}
          {formatDate(first.captured_at)} → {formatDate(last.captured_at)}
        </span>
      </p>
      {sparkline}
      <p className="mt-2 font-mono text-xs text-mist-500">
        {growth !== null ? (
          <>
            stars {growth >= 0 ? "+" : ""}
            {growth.toLocaleString()} over the recorded period · latest
            snapshot {formatRelativeTime(last.captured_at) ?? "recently"}
          </>
        ) : (
          <>latest snapshot {formatRelativeTime(last.captured_at) ?? "recently"} — history builds up as daily snapshots accumulate</>
        )}
      </p>
    </div>
  );
}

export function RepoIntelligenceSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading repository intelligence" className="glass rounded-3xl p-6 sm:p-8">
      <div className="skeleton h-4 w-48" />
      <div className="skeleton mt-3 h-8 w-72" />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-20" />
        ))}
      </div>
    </section>
  );
}

export default async function RepoIntelligence({ tool }: { tool: Tool }) {
  const now = new Date();
  const [intel, snapshots] = await Promise.all([
    getRepoIntel(tool),
    getSnapshots(tool.slug),
  ]);
  const status = classifyMaintenance(intel, now);
  const live = intel !== null;

  const stats: { label: string; value: React.ReactNode; hint?: string }[] = [
    {
      label: "Stars",
      value: (
        <span className="inline-flex items-center gap-1.5">
          <StarIcon className="h-4 w-4 text-amber2-400" />
          {(intel?.stars ?? tool.stars).toLocaleString()}
        </span>
      ),
      hint: intel?.stars != null ? "live from GitHub" : "catalog value",
    },
    {
      label: "Forks",
      value: intel?.forks != null ? intel.forks.toLocaleString() : "—",
    },
    {
      label: "Open issues",
      value: intel?.openIssues != null ? intel.openIssues.toLocaleString() : "—",
    },
    {
      label: "Language",
      value: intel?.language ?? tool.language,
      hint: intel?.language ? "primary, per GitHub" : "catalog value",
    },
    {
      label: "License",
      value: intel?.licenseSpdx ?? tool.license ?? "—",
      hint: intel?.licenseSpdx ? "SPDX, per GitHub" : "catalog value",
    },
    {
      label: "Last push",
      value: intel?.pushedAt
        ? (formatRelativeTime(intel.pushedAt, now) ?? "—")
        : "—",
      hint: intel?.pushedAt ? (formatDate(intel.pushedAt) ?? undefined) : undefined,
    },
    {
      label: "Latest release",
      value: intel?.latestRelease?.tag ? (
        intel.latestRelease.htmlUrl ? (
          <a
            href={intel.latestRelease.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-phosphor-300 underline-offset-4 hover:underline"
          >
            {intel.latestRelease.tag}
          </a>
        ) : (
          intel.latestRelease.tag
        )
      ) : (
        "—"
      ),
      hint: intel?.latestRelease?.publishedAt
        ? (formatDate(intel.latestRelease.publishedAt) ?? undefined)
        : live
          ? "no GitHub releases found"
          : undefined,
    },
    {
      label: "Repository created",
      value: intel?.createdAt ? (formatDate(intel.createdAt) ?? "—") : "—",
    },
    {
      label: "Default branch",
      value: intel?.defaultBranch ?? "—",
    },
    {
      label: "Maintenance",
      value: <StatusPill status={status} />,
      hint: "by last-push recency",
    },
  ];

  return (
    <section
      aria-labelledby="repo-intelligence-heading"
      className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
    >
      <div aria-hidden="true" className="bg-topo pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">repository intelligence</p>
            <h2 id="repo-intelligence-heading" className="heading mt-2 text-3xl">
              {intel ? intel.fullName : "GitHub signal"}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {intel?.archived && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-red-300">
                <WarningIcon className="h-3.5 w-3.5" />
                archived repository
              </span>
            )}
            <StatusPill status={status} />
          </div>
        </div>

        {live ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-mist-500">
            <GithubIcon className="h-3.5 w-3.5" />
            Live from the GitHub API, cached up to 6 hours · generated{" "}
            {formatDate(intel.fetchedAt)} ·{" "}
            <Link href="/intelligence" className="text-phosphor-300 underline-offset-4 hover:underline">
              HackAtlas Intelligence
            </Link>
          </p>
        ) : (
          <p className="mt-3 rounded-xl border border-amber2-500/30 bg-amber2-500/10 px-4 py-3 text-sm leading-relaxed text-mist-300">
            <span className="font-mono font-bold text-amber2-400">
              live data unavailable.
            </span>{" "}
            GitHub could not be reached (or rate-limited this server), so the
            figures below are catalog values where available and “—” where
            only GitHub knows. Nothing here is estimated.
          </p>
        )}

        <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-ink-700/80 bg-ink-900/50 px-4 py-3.5"
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist-500">
                {stat.label}
              </dt>
              <dd className="mt-1.5 truncate font-mono text-[15px] text-mist-100">
                {stat.value}
              </dd>
              {stat.hint && (
                <dd className="mt-0.5 font-mono text-[11px] text-mist-700">
                  {stat.hint}
                </dd>
              )}
            </div>
          ))}
        </dl>

        <p className="mt-4 font-mono text-[11px] leading-relaxed text-mist-700">
          Maintenance status is classified from last-push recency only
          (Active ≤30d · Recently Updated 31–90d · Steady 91–180d · Low
          Recent Activity &gt;180d · Archived overrides). Catalog stars:{" "}
          {formatStars(tool.stars)}.
        </p>

        {snapshots.length > 0 && <SnapshotTimeline snapshots={snapshots} />}
      </div>
    </section>
  );
}
