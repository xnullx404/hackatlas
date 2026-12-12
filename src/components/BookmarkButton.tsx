"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";

/**
 * Bookmark toggle for tool cards and the tool detail page.
 * Logged-out visitors are sent to /login and returned here afterwards.
 */
export default function BookmarkButton({
  slug,
  toolName,
  variant = "card",
}: {
  slug: string;
  toolName: string;
  variant?: "card" | "detail";
}) {
  const router = useRouter();
  const { configured, loading, user, bookmarks, toggleBookmark } = useAuth();
  const [busy, setBusy] = useState(false);
  const saved = bookmarks.has(slug);

  async function onClick(e: React.MouseEvent) {
    // Tool cards are links — don't navigate when toggling.
    e.preventDefault();
    e.stopPropagation();
    if (loading || busy) return;
    if (!configured || !user) {
      router.push(`/login?next=${encodeURIComponent(`/tools/${slug}`)}`);
      return;
    }
    setBusy(true);
    await toggleBookmark(slug);
    setBusy(false);
  }

  const label = saved
    ? `Remove ${toolName} from bookmarks`
    : `Bookmark ${toolName}`;

  if (variant === "detail") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        aria-pressed={saved}
        aria-label={label}
        className={`btn-ghost w-full ${
          saved ? "border-phosphor-500/60 text-phosphor-300" : ""
        }`}
      >
        <span aria-hidden="true">{saved ? "⚑" : "⚐"}</span>
        {saved ? "Bookmarked" : "Bookmark this tool"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-sm transition ${
        saved
          ? "border-phosphor-500/60 bg-phosphor-500/15 text-phosphor-300"
          : "border-ink-600 text-mist-500 hover:border-phosphor-500/50 hover:text-phosphor-300"
      }`}
    >
      <span aria-hidden="true">{saved ? "⚑" : "⚐"}</span>
    </button>
  );
}
