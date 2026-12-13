"use client";

/**
 * Learning progress storage for Mission Maps.
 *
 * Visitors: localStorage only.
 * Signed-in users: localStorage PLUS the Supabase `learning_progress`
 * table (see supabase/migration-learning.sql), merged on load
 * (union of completed steps, best quiz score) and upserted on change.
 *
 * Every remote operation is best-effort: if Supabase is unconfigured
 * (demo mode), the table has not been created yet, or a request fails,
 * progress keeps working locally and nothing blocks learning.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";

export interface MissionProgress {
  /** indexes into the mission's steps array */
  completedSteps: number[];
  /** best knowledge-check score, null until attempted */
  quizScore: number | null;
  quizTotal: number | null;
  updatedAt: string;
}

export type ProgressMap = Record<string, MissionProgress>;
export type SyncState = "local" | "syncing" | "synced" | "unavailable";

const STORAGE_KEY = "hackatlas-learn-progress-v1";

function emptyProgress(): MissionProgress {
  return {
    completedSteps: [],
    quizScore: null,
    quizTotal: null,
    updatedAt: new Date(0).toISOString(),
  };
}

function normalise(raw: unknown): MissionProgress {
  const base = emptyProgress();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<MissionProgress>;
  return {
    completedSteps: Array.isArray(r.completedSteps)
      ? [...new Set(r.completedSteps.filter((n) => Number.isInteger(n) && n >= 0))].sort(
          (a, b) => a - b,
        )
      : [],
    quizScore: typeof r.quizScore === "number" ? r.quizScore : null,
    quizTotal: typeof r.quizTotal === "number" ? r.quizTotal : null,
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : base.updatedAt,
  };
}

/** Union of steps, best quiz score. Pure — safe to unit-test. */
export function mergeProgress(
  a: MissionProgress,
  b: MissionProgress,
): MissionProgress {
  const steps = [...new Set([...a.completedSteps, ...b.completedSteps])].sort(
    (x, y) => x - y,
  );
  const best =
    (a.quizScore ?? -1) >= (b.quizScore ?? -1)
      ? { quizScore: a.quizScore, quizTotal: a.quizTotal }
      : { quizScore: b.quizScore, quizTotal: b.quizTotal };
  return {
    completedSteps: steps,
    ...best,
    updatedAt: a.updatedAt > b.updatedAt ? a.updatedAt : b.updatedAt,
  };
}

function readLocal(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: ProgressMap = {};
    for (const [slug, value] of Object.entries(parsed)) {
      out[slug] = normalise(value);
    }
    return out;
  } catch {
    return {};
  }
}

function writeLocal(map: ProgressMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* private mode / quota — learning still works for the session */
  }
}

interface ProgressRow {
  mission_slug: string;
  completed_steps: unknown;
  quiz_score: number | null;
  quiz_total: number | null;
  updated_at: string;
}

export function useLearningProgress() {
  const { user, configured, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<ProgressMap>({});
  const [ready, setReady] = useState(false);
  const [syncState, setSyncState] = useState<SyncState>("local");
  const progressRef = useRef<ProgressMap>({});
  const userIdRef = useRef<string | null>(null);
  userIdRef.current = user?.id ?? null;

  const apply = useCallback((map: ProgressMap) => {
    progressRef.current = map;
    setProgress(map);
    writeLocal(map);
  }, []);

  const pushRemote = useCallback(
    async (slug: string, entry: MissionProgress) => {
      const userId = userIdRef.current;
      if (!userId) return;
      const supabase = createClient();
      if (!supabase) return;
      try {
        const { error } = await supabase.from("learning_progress").upsert(
          {
            user_id: userId,
            mission_slug: slug,
            completed_steps: entry.completedSteps,
            quiz_score: entry.quizScore,
            quiz_total: entry.quizTotal,
            updated_at: entry.updatedAt,
          },
          { onConflict: "user_id,mission_slug" },
        );
        setSyncState(error ? "unavailable" : "synced");
      } catch {
        setSyncState("unavailable");
      }
    },
    [],
  );

  /* Initial local load. */
  useEffect(() => {
    const local = readLocal();
    progressRef.current = local;
    setProgress(local);
    setReady(true);
  }, []);

  /* When a user is present, pull remote rows, merge, push the merge back. */
  useEffect(() => {
    if (!ready || authLoading || !user) return;
    const supabase = createClient();
    if (!supabase) return;
    let cancelled = false;
    setSyncState("syncing");
    (async () => {
      try {
        const { data, error } = await supabase
          .from("learning_progress")
          .select("mission_slug, completed_steps, quiz_score, quiz_total, updated_at")
          .eq("user_id", user.id);
        if (cancelled) return;
        if (error) {
          // Table not created yet (migration not run) or RLS issue:
          // fall back to local-only, never block learning.
          setSyncState("unavailable");
          return;
        }
        const merged: ProgressMap = { ...progressRef.current };
        for (const row of (data ?? []) as ProgressRow[]) {
          const remote = normalise({
            completedSteps: row.completed_steps,
            quizScore: row.quiz_score,
            quizTotal: row.quiz_total,
            updatedAt: row.updated_at,
          });
          merged[row.mission_slug] = merged[row.mission_slug]
            ? mergeProgress(merged[row.mission_slug], remote)
            : remote;
        }
        apply(merged);
        setSyncState("synced");
        // Push back anything the merge added (e.g. progress made as a guest).
        await Promise.all(
          Object.entries(merged).map(([slug, entry]) => pushRemote(slug, entry)),
        );
      } catch {
        if (!cancelled) setSyncState("unavailable");
      }
    })();
    return () => {
      cancelled = true;
    };
    // Re-run when the signed-in user changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, authLoading, user?.id]);

  const update = useCallback(
    (slug: string, mutate: (prev: MissionProgress) => MissionProgress) => {
      const prev = progressRef.current[slug] ?? emptyProgress();
      const next: MissionProgress = {
        ...normalise(mutate(prev)),
        updatedAt: new Date().toISOString(),
      };
      apply({ ...progressRef.current, [slug]: next });
      void pushRemote(slug, next);
    },
    [apply, pushRemote],
  );

  const reset = useCallback(
    (slug: string) => {
      const next = { ...progressRef.current };
      delete next[slug];
      apply(next);
      const userId = userIdRef.current;
      const supabase = createClient();
      if (userId && supabase) {
        void (async () => {
          try {
            const { error } = await supabase
              .from("learning_progress")
              .delete()
              .eq("user_id", userId)
              .eq("mission_slug", slug);
            if (error) setSyncState("unavailable");
          } catch {
            setSyncState("unavailable");
          }
        })();
      }
    },
    [apply],
  );

  return {
    progress,
    ready,
    syncState,
    /** true when Supabase env vars exist (not demo mode) */
    configured,
    signedIn: Boolean(user),
    update,
    reset,
  };
}

/** 0–100 across steps + knowledge check (quiz counts as one final unit). */
export function missionPercent(
  entry: MissionProgress | undefined,
  stepCount: number,
): number {
  if (!entry || stepCount <= 0) return 0;
  const doneSteps = entry.completedSteps.filter((n) => n < stepCount).length;
  const quizDone = entry.quizScore !== null ? 1 : 0;
  return Math.round(((doneSteps + quizDone) / (stepCount + 1)) * 100);
}

export function isMissionComplete(
  entry: MissionProgress | undefined,
  stepCount: number,
): boolean {
  if (!entry) return false;
  return (
    entry.completedSteps.filter((n) => n < stepCount).length >= stepCount &&
    entry.quizScore !== null
  );
}
