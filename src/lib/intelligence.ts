import type { RepoIntel } from "./github";
import type { Category, Tool } from "./types";

/**
 * Intelligence Center aggregation + maintenance classification.
 *
 * This module is pure (no fetching, no env vars) so it is safe to import
 * from both server and client components. Data fetching lives in
 * `src/lib/github.ts` (server-only) and the page/components that query
 * Supabase snapshots.
 *
 * ---------------------------------------------------------------------------
 * MAINTENANCE CLASSIFICATION METHODOLOGY (exact thresholds)
 * ---------------------------------------------------------------------------
 * Based solely on the repository's `pushed_at` timestamp from the GitHub
 * API (last push to any branch), measured in whole days before "now":
 *
 *   Archived            GitHub reports `archived: true`. Overrides every
 *                       other band — an archived repo is read-only no
 *                       matter how recent its last push was.
 *   Active              last push ≤ 30 days ago.
 *   Recently Updated    last push 31–90 days ago.
 *   Steady              last push 91–180 days ago. (Defined band for the
 *                       90–180 day range: not recent, not yet quiet.)
 *   Low Recent Activity last push > 180 days ago.
 *   Unknown             no live GitHub data for this repo (unreachable,
 *                       rate-limited, or no `pushed_at`). We never guess a
 *                       status without data.
 *
 * Caveats shown in the UI: push recency measures commit activity only. A
 * mature, stable tool may need few commits; "Low Recent Activity" is not a
 * claim that a project is abandoned or unsafe, and "Active" is not an
 * endorsement.
 * ---------------------------------------------------------------------------
 */

export type MaintenanceStatus =
  | "archived"
  | "active"
  | "recently-updated"
  | "steady"
  | "low-activity"
  | "unknown";

export const MAINTENANCE_THRESHOLDS = {
  activeMaxDays: 30,
  recentlyUpdatedMaxDays: 90,
  steadyMaxDays: 180,
} as const;

export const STATUS_META: Record<
  MaintenanceStatus,
  { label: string; description: string }
> = {
  archived: {
    label: "Archived",
    description: "GitHub reports this repository as archived (read-only).",
  },
  active: {
    label: "Active",
    description: "Last push within 30 days.",
  },
  "recently-updated": {
    label: "Recently Updated",
    description: "Last push 31–90 days ago.",
  },
  steady: {
    label: "Steady",
    description: "Last push 91–180 days ago.",
  },
  "low-activity": {
    label: "Low Recent Activity",
    description: "Last push more than 180 days ago.",
  },
  unknown: {
    label: "Unknown",
    description: "No live GitHub data available for this repository.",
  },
};

/** Display order for health counts (best signal first, unknown last). */
export const STATUS_ORDER: MaintenanceStatus[] = [
  "active",
  "recently-updated",
  "steady",
  "low-activity",
  "archived",
  "unknown",
];

const DAY_MS = 86_400_000;

/** Whole days between an ISO timestamp and `now`; null if unparseable. */
export function daysSince(iso: string | null, now: Date): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  // Clamp future timestamps (clock skew) to 0 rather than going negative.
  return Math.max(0, Math.floor((now.getTime() - t) / DAY_MS));
}

/**
 * Classify one repository. Never classifies without data: a null intel
 * payload or a missing `pushed_at` is always "unknown" (unless GitHub
 * explicitly reports the repo archived).
 */
export function classifyMaintenance(
  intel: RepoIntel | null | undefined,
  now: Date = new Date(),
): MaintenanceStatus {
  if (!intel) return "unknown";
  if (intel.archived === true) return "archived";
  const days = daysSince(intel.pushedAt, now);
  if (days === null) return "unknown";
  if (days <= MAINTENANCE_THRESHOLDS.activeMaxDays) return "active";
  if (days <= MAINTENANCE_THRESHOLDS.recentlyUpdatedMaxDays)
    return "recently-updated";
  if (days <= MAINTENANCE_THRESHOLDS.steadyMaxDays) return "steady";
  return "low-activity";
}

/** "3d ago" / "5mo ago" / "2y ago" style relative time; null-safe. */
export function formatRelativeTime(
  iso: string | null,
  now: Date = new Date(),
): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const diffMs = now.getTime() - t;
  if (diffMs < 0) return "just now";
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}

/** "12 Dec 2026" style date (UTC, deterministic across server/client). */
export function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Bar colours per category, matching the accent hues used by
 * `categoryAccent` in src/components/icons.tsx.
 */
export const CATEGORY_COLORS: Record<string, string> = {
  "recon-osint": "#4dd8f0",
  "web-testing": "#3dff8f",
  network: "#a78bfa",
  "password-auditing": "#ffc857",
  wireless: "#38bdf8",
  forensics: "#2dd4bf",
  "exploitation-frameworks": "#f87171",
  defensive: "#34d399",
  resources: "#fb923c",
};

export function categoryColor(slug: string): string {
  return CATEGORY_COLORS[slug] ?? "#3dff8f";
}

/** One catalog tool joined with its (possibly missing) live intel. */
export interface IntelRow {
  tool: Tool;
  intel: RepoIntel | null;
  status: MaintenanceStatus;
  /** Live stars when GitHub answered, otherwise the catalog value. */
  effectiveStars: number;
  starsSource: "github" | "catalog";
  /** Whole days since last push; null when unknown. */
  daysSincePush: number | null;
}

export interface CategoryDistribution {
  slug: string;
  name: string;
  count: number;
  /** Share of indexed tools, 0–1. */
  share: number;
  /** Effective (live-or-catalog) stars summed over the category. */
  stars: number;
  color: string;
}

export interface IntelligenceSummary {
  rows: IntelRow[];
  indexedTools: number;
  /** How many repos GitHub answered for on this render. */
  liveCount: number;
  /** Sum of effective stars (live where available, catalog otherwise). */
  totalStars: number;
  /** Human label describing where totalStars came from. */
  totalStarsSource: string;
  healthCounts: Record<MaintenanceStatus, number>;
  /** Rows with a known last-push, most recent first. */
  activity: IntelRow[];
  /** Rows by effective stars, descending. */
  mostStarred: IntelRow[];
  categoryDistribution: CategoryDistribution[];
  /**
   * Newest tools by catalog `created_at`. When the catalog carries no
   * creation dates (seed/demo data), falls back to featured tools and
   * `recentlyDiscoveredIsFallback` is true so the UI can label it honestly.
   */
  recentlyDiscovered: IntelRow[];
  recentlyDiscoveredIsFallback: boolean;
}

export function summarizeIntelligence(
  tools: Tool[],
  categories: Category[],
  intelBySlug: Map<string, RepoIntel>,
  now: Date = new Date(),
): IntelligenceSummary {
  const rows: IntelRow[] = tools.map((tool) => {
    const intel = intelBySlug.get(tool.slug) ?? null;
    const liveStars = intel?.stars ?? null;
    return {
      tool,
      intel,
      status: classifyMaintenance(intel, now),
      effectiveStars: liveStars ?? tool.stars,
      starsSource: liveStars !== null ? "github" : "catalog",
      daysSincePush: intel ? daysSince(intel.pushedAt, now) : null,
    };
  });

  const liveCount = rows.filter((r) => r.intel !== null).length;
  const totalStars = rows.reduce((sum, r) => sum + r.effectiveStars, 0);
  const totalStarsSource =
    liveCount === 0
      ? "catalog values — live GitHub data unavailable"
      : liveCount === rows.length
        ? "live from GitHub (cached up to 6h)"
        : `live from GitHub for ${liveCount}/${rows.length} repos, catalog values for the rest`;

  const healthCounts = Object.fromEntries(
    STATUS_ORDER.map((s) => [s, 0]),
  ) as Record<MaintenanceStatus, number>;
  for (const row of rows) healthCounts[row.status] += 1;

  const activity = rows
    .filter((r) => r.intel?.pushedAt)
    .sort((a, b) =>
      (b.intel!.pushedAt ?? "").localeCompare(a.intel!.pushedAt ?? ""),
    );

  const mostStarred = [...rows].sort(
    (a, b) => b.effectiveStars - a.effectiveStars,
  );

  const categoryDistribution: CategoryDistribution[] = categories
    .map((category) => {
      const inCategory = rows.filter((r) => r.tool.category === category.slug);
      return {
        slug: category.slug,
        name: category.name,
        count: inCategory.length,
        share: rows.length > 0 ? inCategory.length / rows.length : 0,
        stars: inCategory.reduce((sum, r) => sum + r.effectiveStars, 0),
        color: categoryColor(category.slug),
      };
    })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count || b.stars - a.stars);

  const withCreatedAt = rows.filter((r) => r.tool.created_at);
  const recentlyDiscoveredIsFallback = withCreatedAt.length === 0;
  const recentlyDiscovered = recentlyDiscoveredIsFallback
    ? // No discovery dates in the catalog yet: show featured tools and let
      // the UI say so, rather than pretending these are "new".
      [...rows]
        .sort(
          (a, b) =>
            Number(b.tool.featured) - Number(a.tool.featured) ||
            b.effectiveStars - a.effectiveStars,
        )
        .slice(0, 6)
    : [...withCreatedAt]
        .sort((a, b) =>
          (b.tool.created_at ?? "").localeCompare(a.tool.created_at ?? ""),
        )
        .slice(0, 6);

  return {
    rows,
    indexedTools: rows.length,
    liveCount,
    totalStars,
    totalStarsSource,
    healthCounts,
    activity,
    mostStarred,
    categoryDistribution,
    recentlyDiscovered,
    recentlyDiscoveredIsFallback,
  };
}

/* ---------------------------------------------------------------------------
 * Repository snapshots + trending
 * ---------------------------------------------------------------------------
 * Snapshots are recorded by GET /api/cron/snapshot into the
 * `repository_snapshots` table (see supabase/migration-intelligence.sql).
 * "Trending" is only ever computed from real snapshot history: a repo needs
 * at least 2 snapshots spanning at least 7 days before any growth figure is
 * shown. Until then the dashboard shows "Most Starred" and nothing else.
 */

export interface RepositorySnapshot {
  tool_slug: string;
  stars: number | null;
  forks: number | null;
  open_issues: number | null;
  pushed_at: string | null;
  archived: boolean | null;
  captured_at: string;
}

export const TRENDING_MIN_SNAPSHOTS = 2;
export const TRENDING_MIN_SPAN_DAYS = 7;

export interface TrendingEntry {
  slug: string;
  /** Star change between the oldest and newest usable snapshots. */
  starGrowth: number;
  /** Days between those snapshots. */
  spanDays: number;
  /** Growth normalised to stars/week, for fair comparison. */
  starsPerWeek: number;
  fromStars: number;
  toStars: number;
  fromDate: string;
  toDate: string;
}

/**
 * Compute star growth per tool from snapshot history. Returns an empty
 * array until enough history exists (≥2 snapshots spanning ≥7 days for a
 * given repo) — callers must only label anything "Trending" when this
 * returns entries.
 */
export function computeTrending(
  snapshots: RepositorySnapshot[],
): TrendingEntry[] {
  const bySlug = new Map<string, RepositorySnapshot[]>();
  for (const snap of snapshots) {
    if (snap.stars === null || Number.isNaN(Date.parse(snap.captured_at)))
      continue;
    const list = bySlug.get(snap.tool_slug) ?? [];
    list.push(snap);
    bySlug.set(snap.tool_slug, list);
  }

  const entries: TrendingEntry[] = [];
  for (const [slug, list] of bySlug) {
    if (list.length < TRENDING_MIN_SNAPSHOTS) continue;
    const sorted = [...list].sort((a, b) =>
      a.captured_at.localeCompare(b.captured_at),
    );
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const spanDays =
      (Date.parse(last.captured_at) - Date.parse(first.captured_at)) / DAY_MS;
    if (spanDays < TRENDING_MIN_SPAN_DAYS) continue;
    const starGrowth = (last.stars ?? 0) - (first.stars ?? 0);
    entries.push({
      slug,
      starGrowth,
      spanDays: Math.round(spanDays * 10) / 10,
      starsPerWeek: Math.round(((starGrowth / spanDays) * 7) * 10) / 10,
      fromStars: first.stars ?? 0,
      toStars: last.stars ?? 0,
      fromDate: first.captured_at,
      toDate: last.captured_at,
    });
  }

  return entries.sort((a, b) => b.starsPerWeek - a.starsPerWeek);
}
