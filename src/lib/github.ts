import type { Tool } from "./types";

/**
 * Server-only GitHub public API layer for Repository Intelligence.
 *
 * IMPORTANT: only import this module from Server Components, Route Handlers
 * or other server code. It reads the optional GITHUB_TOKEN env var, which
 * must never reach the browser (it is not a NEXT_PUBLIC_ var, so Next.js
 * will not inline it into client bundles, but keep the import server-side
 * regardless).
 *
 * Rate-limit strategy:
 *  - Unauthenticated GitHub API allows 60 requests/hour/IP. The catalog has
 *    ~31 repos, so every response is cached in the Next.js Data Cache for
 *    6 hours (`next: { revalidate: 21600 }`). Repeat page renders inside
 *    that window cost zero GitHub requests.
 *  - `getAllRepoIntel` fetches repo metadata only (1 request/repo) by
 *    default. Latest-release lookups (a 2nd request/repo) are opt-in there
 *    and only used by the single-tool page, keeping a cold dashboard sync
 *    at ~31 requests — inside the unauthenticated budget.
 *  - Setting GITHUB_TOKEN (a classic PAT with no scopes, or a fine-grained
 *    token with public-repo read) raises the limit to 5,000/hour and is
 *    recommended in production. It is optional; everything degrades
 *    gracefully without it.
 *  - 403/429 (rate limited), 404 (repo moved/deleted), network failures and
 *    malformed payloads all degrade to `null` for that repo. This module
 *    never throws and never invents data: every field GitHub did not
 *    provide is `null`.
 */

/** Seconds GitHub responses stay in the Next.js Data Cache (6 hours). */
export const GITHUB_REVALIDATE_SECONDS = 21600;

export interface LatestRelease {
  tag: string | null;
  name: string | null;
  publishedAt: string | null;
  htmlUrl: string | null;
}

export interface RepoIntel {
  /** Catalog slug this intel belongs to. */
  slug: string;
  owner: string;
  repo: string;
  fullName: string;
  htmlUrl: string | null;
  stars: number | null;
  forks: number | null;
  openIssues: number | null;
  language: string | null;
  /** SPDX identifier, e.g. "MIT", "GPL-3.0". Null when GitHub has none. */
  licenseSpdx: string | null;
  licenseName: string | null;
  /** Last push to any branch (ISO string) — basis for maintenance status. */
  pushedAt: string | null;
  updatedAt: string | null;
  createdAt: string | null;
  archived: boolean | null;
  defaultBranch: string | null;
  /** Null when not fetched, or when the repo has no GitHub releases. */
  latestRelease: LatestRelease | null;
  /**
   * When this payload was produced by the server. Because responses are
   * cached for up to 6h, the underlying GitHub data may be older than this
   * timestamp; UIs must label it as cached, not as a live sync time.
   */
  fetchedAt: string;
  source: "github";
}

export interface ParsedRepo {
  owner: string;
  repo: string;
}

/**
 * Parse `owner/repo` out of a tool's github_url.
 * Accepts https://github.com/owner/repo with optional trailing path,
 * `.git` suffix, query or fragment. Returns null for anything else.
 */
export function parseGithubRepo(githubUrl: string): ParsedRepo | null {
  if (!githubUrl) return null;
  let url: URL;
  try {
    url = new URL(githubUrl.trim());
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host !== "github.com" && host !== "www.github.com") return null;
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;
  const owner = decodeURIComponent(segments[0]);
  const repo = decodeURIComponent(segments[1]).replace(/\.git$/i, "");
  // GitHub owner/repo names: alphanumerics, hyphens, underscores, dots.
  const valid = /^[A-Za-z0-9_.-]+$/;
  if (!valid.test(owner) || !valid.test(repo)) return null;
  return { owner, repo };
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "HackAtlas-Intelligence",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Fetch one GitHub API path with the 6h Data Cache. Returns parsed JSON or
 * null on any failure (rate limit, 404, network, bad JSON). Never throws,
 * so builds and ISR regenerations survive GitHub being unreachable.
 */
async function githubFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: githubHeaders(),
      next: { revalidate: GITHUB_REVALIDATE_SECONDS },
      // Don't let a hung connection stall a build/regeneration forever.
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // 403/429 = rate limited (or abuse detection); 404 = moved/deleted.
      // Either way this repo degrades to "unknown" instead of failing.
      if (res.status === 403 || res.status === 429) {
        console.warn(
          `[github] rate limited on ${path} (${res.status}); ` +
            "serving catalog fallback. Set GITHUB_TOKEN to raise the limit.",
        );
      }
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface GithubRepoPayload {
  full_name?: string;
  html_url?: string;
  stargazers_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  language?: string | null;
  license?: { spdx_id?: string | null; name?: string | null } | null;
  pushed_at?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
  archived?: boolean;
  default_branch?: string | null;
}

interface GithubReleasePayload {
  tag_name?: string | null;
  name?: string | null;
  published_at?: string | null;
  html_url?: string | null;
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

export interface RepoIntelOptions {
  /**
   * Also fetch the latest GitHub release (one extra API request).
   * Default true for single-tool lookups; `getAllRepoIntel` defaults it off.
   */
  includeRelease?: boolean;
}

/**
 * Live intelligence for one catalog tool, or null when the URL is not a
 * GitHub repo or GitHub could not be reached / rate-limited us.
 */
export async function getRepoIntel(
  tool: Pick<Tool, "slug" | "github_url">,
  options: RepoIntelOptions = {},
): Promise<RepoIntel | null> {
  const parsed = parseGithubRepo(tool.github_url);
  if (!parsed) return null;
  const { owner, repo } = parsed;
  const includeRelease = options.includeRelease ?? true;

  const [repoPayload, releasePayload] = await Promise.all([
    githubFetch<GithubRepoPayload>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    ),
    includeRelease
      ? githubFetch<GithubReleasePayload>(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases/latest`,
        )
      : Promise.resolve(null),
  ]);

  if (!repoPayload) return null;

  const spdx = str(repoPayload.license?.spdx_id);
  return {
    slug: tool.slug,
    owner,
    repo,
    fullName: str(repoPayload.full_name) ?? `${owner}/${repo}`,
    htmlUrl: str(repoPayload.html_url),
    stars: num(repoPayload.stargazers_count),
    forks: num(repoPayload.forks_count),
    openIssues: num(repoPayload.open_issues_count),
    language: str(repoPayload.language),
    // GitHub reports "NOASSERTION" when it cannot identify the license;
    // that is not a real SPDX id, so surface it as unknown.
    licenseSpdx: spdx && spdx !== "NOASSERTION" ? spdx : null,
    licenseName: str(repoPayload.license?.name),
    pushedAt: str(repoPayload.pushed_at),
    updatedAt: str(repoPayload.updated_at),
    createdAt: str(repoPayload.created_at),
    archived:
      typeof repoPayload.archived === "boolean" ? repoPayload.archived : null,
    defaultBranch: str(repoPayload.default_branch),
    latestRelease: releasePayload
      ? {
          tag: str(releasePayload.tag_name),
          name: str(releasePayload.name),
          publishedAt: str(releasePayload.published_at),
          htmlUrl: str(releasePayload.html_url),
        }
      : null,
    fetchedAt: new Date().toISOString(),
    source: "github",
  };
}

/**
 * Intelligence for the whole catalog, keyed by tool slug. Degrades per
 * repo: failures are simply absent from the map. Requests run with bounded
 * concurrency so a cold cache doesn't fire 31 simultaneous connections.
 */
export async function getAllRepoIntel(
  tools: Pick<Tool, "slug" | "github_url">[],
  options: RepoIntelOptions = {},
): Promise<Map<string, RepoIntel>> {
  const includeRelease = options.includeRelease ?? false;
  const results = new Map<string, RepoIntel>();
  const queue = [...tools];
  const CONCURRENCY = 6;

  async function worker() {
    for (;;) {
      const tool = queue.shift();
      if (!tool) return;
      const intel = await getRepoIntel(tool, { includeRelease });
      if (intel) results.set(tool.slug, intel);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, tools.length) }, worker),
  );
  return results;
}
