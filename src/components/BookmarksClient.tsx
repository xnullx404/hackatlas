"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoAuthNotice } from "@/components/auth/AuthShell";
import { useAuth } from "@/components/AuthProvider";
import ToolCard from "@/components/ToolCard";
import { BookmarkIcon } from "@/components/icons";
import { getMission } from "@/lib/missions";
import { createClient } from "@/lib/supabase/client";
import type { Category, Submission, Tool } from "@/lib/types";

interface SavedMission {
  id: string;
  mission_slug: string;
  target: string;
  skill: string;
  os: string;
  created_at?: string;
}

const STATUS_STYLES: Record<Submission["status"], string> = {
  pending: "border-amber2-500/40 text-amber2-400",
  approved: "border-phosphor-500/40 text-phosphor-300",
  rejected: "border-red-500/40 text-red-400",
};

export default function BookmarksClient({
  tools,
  categories,
}: {
  tools: Tool[];
  categories: Category[];
}) {
  const { configured, loading, user, bookmarks } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[] | null>(null);
  const [savedMissions, setSavedMissions] = useState<SavedMission[]>([]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase || !user) {
      setSubmissions(null);
      return;
    }
    let mounted = true;
    supabase
      .from("submissions")
      .select("*")
      .eq("submitted_by", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (mounted) setSubmissions((data as Submission[] | null) ?? []);
      });
    supabase
      .from("saved_missions")
      .select("id, mission_slug, target, skill, os, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        // Table may not exist until migration-missions.sql runs — degrade quietly.
        if (mounted && !error && data)
          setSavedMissions(data as SavedMission[]);
      });
    return () => {
      mounted = false;
    };
  }, [user]);

  if (!configured) return <DemoAuthNotice />;

  if (loading) {
    return (
      <p className="font-mono text-sm text-mist-500">
        $ loading your atlas<span className="animate-blink">▊</span>
      </p>
    );
  }

  if (!user) {
    return (
      <div className="glass rounded-3xl px-6 py-10 text-center">
        <BookmarkIcon className="mx-auto h-8 w-8 text-phosphor-300" />
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist-300">
          Log in to see the tools you have bookmarked and track your
          submissions. No account yet? Creating one is free.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/login?next=%2Fbookmarks" className="btn-primary">
            Log in →
          </Link>
          <Link href="/signup?next=%2Fbookmarks" className="btn-ghost">
            Create account
          </Link>
        </div>
      </div>
    );
  }

  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name;
  const savedTools = tools.filter((t) => bookmarks.has(t.slug));

  return (
    <div>
      <section>
        <h2 className="heading text-2xl">
          Saved tools
          <span className="ml-3 font-mono text-sm font-normal text-mist-500">
            {savedTools.length} bookmarked
          </span>
        </h2>
        {savedTools.length === 0 ? (
          <div className="glass mt-5 rounded-3xl px-6 py-10 text-center">
            <BookmarkIcon className="mx-auto h-8 w-8 text-mist-500" />
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist-300">
              Nothing saved yet. Tap the bookmark icon on any tool card to pin it
              here for quick access.
            </p>
            <Link href="/tools" className="btn-primary mt-6">
              Browse tools →
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedTools.map((tool) => (
              <ToolCard
                key={tool.slug}
                tool={tool}
                categoryName={categoryName(tool.category)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-14">
        <h2 className="heading text-2xl">Saved missions</h2>
        {savedMissions.length === 0 ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist-300">
            No saved mission plans yet. Build one in the{" "}
            <Link
              href="/missions"
              className="text-phosphor-300 underline-offset-4 hover:underline"
            >
              Mission Planner →
            </Link>{" "}
            and save it here.
          </p>
        ) : (
          <ul className="glass mt-5 divide-y divide-ink-700/60 overflow-hidden rounded-2xl">
            {savedMissions.map((m) => (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="font-display font-bold text-mist-100">
                    {getMission(m.mission_slug)?.name ?? m.mission_slug}
                    {m.target ? (
                      <span className="text-gradient"> · {m.target}</span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-mist-500">
                    {m.skill} · {m.os}
                    {m.created_at
                      ? ` · ${new Date(m.created_at).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>
                <Link
                  href={`/missions?mission=${m.mission_slug}&target=${encodeURIComponent(m.target)}&skill=${m.skill}&os=${m.os}`}
                  className="btn-ghost px-4 py-2 text-xs"
                >
                  Reopen plan →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14">
        <h2 className="heading text-2xl">My submissions</h2>
        {submissions === null ? (
          <p className="mt-4 font-mono text-sm text-mist-500">Loading…</p>
        ) : submissions.length === 0 ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist-300">
            You have not submitted any tools yet. Found a gem the atlas is
            missing?{" "}
            <Link
              href="/submit"
              className="text-phosphor-300 underline-offset-4 hover:underline"
            >
              Submit it for review →
            </Link>
          </p>
        ) : (
          <ul className="glass mt-5 divide-y divide-ink-700/60 overflow-hidden rounded-2xl">
            {submissions.map((sub) => (
              <li
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-mist-100">
                    {sub.tool_name}
                  </p>
                  <p className="mt-0.5 break-all font-mono text-xs text-mist-500">
                    {sub.github_url.replace("https://github.com/", "github.com/")}
                    {sub.created_at
                      ? ` · ${new Date(sub.created_at).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${STATUS_STYLES[sub.status]}`}
                >
                  {sub.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
