"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoAuthNotice } from "@/components/auth/AuthShell";
import { useAuth } from "@/components/AuthProvider";
import ToolCard from "@/components/ToolCard";
import { createClient } from "@/lib/supabase/client";
import type { Category, Submission, Tool } from "@/lib/types";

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
      <div className="rounded-xl border border-ink-700 bg-ink-850 px-6 py-10 text-center">
        <p className="font-mono text-2xl text-phosphor-300">⚐</p>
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
        <h2 className="text-xl font-bold tracking-tight">
          Saved tools
          <span className="ml-3 font-mono text-sm font-normal text-mist-500">
            {savedTools.length} bookmarked
          </span>
        </h2>
        {savedTools.length === 0 ? (
          <div className="mt-5 rounded-xl border border-ink-700 bg-ink-850 px-6 py-10 text-center">
            <p className="font-mono text-2xl text-mist-500">⚐</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist-300">
              Nothing saved yet. Tap the ⚐ flag on any tool card to pin it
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
        <h2 className="text-xl font-bold tracking-tight">My submissions</h2>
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
          <ul className="mt-5 divide-y divide-ink-700/70 rounded-xl border border-ink-700 bg-ink-850">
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
