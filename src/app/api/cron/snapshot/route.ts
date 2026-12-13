import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getTools } from "@/lib/data";
import { getAllRepoIntel } from "@/lib/github";

/**
 * Daily repository snapshot recorder.
 *
 * GET /api/cron/snapshot
 *
 * Fetches live GitHub metadata for every catalog tool and inserts one row
 * per repo into `repository_snapshots` (see
 * supabase/migration-intelligence.sql). Accumulated history powers the
 * star-growth "Trending" section on /intelligence (activates once a repo
 * has ≥2 snapshots spanning ≥7 days) and the recorded-activity timeline on
 * tool pages.
 *
 * Auth & configuration (all server-only env vars):
 *  - CRON_SECRET (recommended): when set, callers must send
 *    `Authorization: Bearer <CRON_SECRET>`. Vercel Cron sends this header
 *    automatically when CRON_SECRET is set in the project env. When unset,
 *    the route is open — acceptable only because it writes public GitHub
 *    metadata and dedupes within 12h, but setting it is strongly advised.
 *  - SUPABASE_SERVICE_ROLE_KEY + NEXT_PUBLIC_SUPABASE_URL: required to
 *    write. The service-role key bypasses RLS (the table has no public
 *    write policy). NEVER expose it to the browser or prefix it with
 *    NEXT_PUBLIC_. Without it, this route returns 200 {status:"skipped"}
 *    with an explanation instead of crashing.
 *  - GITHUB_TOKEN (optional): raises the GitHub API rate limit; see
 *    src/lib/github.ts.
 *
 * Vercel Cron setup (free/Hobby tier allows one daily cron run) — the
 * coordinator owns vercel.json; the snippet to add is:
 *
 *   {
 *     "crons": [
 *       { "path": "/api/cron/snapshot", "schedule": "0 3 * * *" }
 *     ]
 *   }
 *
 * ("0 3 * * *" = daily at 03:00 UTC. Hobby crons may fire anywhere within
 * the scheduled hour, which is fine for daily snapshots.)
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// Fetching ~31 repos can take a while on a cold cache.
export const maxDuration = 60;

/** Skip if a snapshot batch was already recorded this recently. */
const DEDUPE_WINDOW_MS = 12 * 60 * 60 * 1000;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  // Fail closed: without CRON_SECRET the endpoint stays locked.
  // (Pentest finding 2026-12-13: open endpoint allowed unauthenticated
  // snapshot writes.) Vercel Cron sends the Bearer header automatically
  // once CRON_SECRET is set in the project env.
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { status: "unauthorized", error: "Missing or invalid CRON_SECRET bearer token." },
      { status: 401 },
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({
      status: "skipped",
      reason:
        "SUPABASE_SERVICE_ROLE_KEY (and NEXT_PUBLIC_SUPABASE_URL) not configured. " +
        "Set them in the server environment and run supabase/migration-intelligence.sql " +
        "to enable daily snapshots. No data was written.",
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Dedupe: if the newest snapshot is fresh, a batch already ran (cron
  // retry, manual double-trigger) — don't skew the history with duplicates.
  // If this query errors (e.g. table not migrated yet) we fall through and
  // let the insert surface the real error below.
  const { data: latest, error: latestError } = await supabase
    .from("repository_snapshots")
    .select("captured_at")
    .order("captured_at", { ascending: false })
    .limit(1);
  if (!latestError && latest && latest.length > 0) {
    const lastCaptured = Date.parse(latest[0].captured_at as string);
    if (!Number.isNaN(lastCaptured) && Date.now() - lastCaptured < DEDUPE_WINDOW_MS) {
      return NextResponse.json({
        status: "skipped",
        reason: `Snapshots already recorded at ${latest[0].captured_at} (within 12h).`,
        lastCapturedAt: latest[0].captured_at,
      });
    }
  }

  const tools = await getTools();
  // Metadata only (no latest-release calls) to stay inside GitHub rate
  // limits; per-repo failures degrade to "skipped" entries, never a crash.
  const intelBySlug = await getAllRepoIntel(tools);

  const capturedAt = new Date().toISOString();
  const rows = tools.flatMap((tool) => {
    const intel = intelBySlug.get(tool.slug);
    if (!intel) return [];
    return [
      {
        tool_slug: tool.slug,
        stars: intel.stars,
        forks: intel.forks,
        open_issues: intel.openIssues,
        pushed_at: intel.pushedAt,
        archived: intel.archived,
        captured_at: capturedAt,
      },
    ];
  });

  if (rows.length === 0) {
    return NextResponse.json({
      status: "skipped",
      reason:
        "GitHub returned no data for any catalog repo (unreachable or rate-limited). " +
        "No snapshots written; the next scheduled run will retry.",
      catalogTools: tools.length,
    });
  }

  const { error } = await supabase.from("repository_snapshots").insert(rows);
  if (error) {
    return NextResponse.json(
      {
        status: "error",
        error: error.message,
        hint: "Has supabase/migration-intelligence.sql been run in the Supabase SQL editor?",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    status: "ok",
    capturedAt,
    inserted: rows.length,
    catalogTools: tools.length,
    skippedRepos: tools.length - rows.length,
  });
}
