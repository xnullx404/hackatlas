import type { Metadata } from "next";
import BookmarksClient from "@/components/BookmarksClient";
import { getCategories, getTools } from "@/lib/data";

export const metadata: Metadata = {
  title: "My bookmarks",
  description: "Your bookmarked HackAtlas tools and submission status.",
  robots: { index: false, follow: false },
};

export default async function BookmarksPage() {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        $ cat ~/.hackatlas/bookmarks
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        My bookmarks
      </h1>
      <div className="mt-10">
        <BookmarksClient tools={tools} categories={categories} />
      </div>
    </div>
  );
}
