import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import ToolCard from "@/components/ToolCard";
import Reveal from "@/components/Reveal";
import ToolFilters from "@/components/ToolFilters";
import { filterTools, getCategories, getTools, type ToolFilters as Filters } from "@/lib/data";

export const metadata: Metadata = {
  title: "All Tools",
  description:
    "Browse and filter the full HackAtlas directory of open-source ethical hacking tools by category, difficulty, language, and platform.",
};

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const get = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : undefined;

  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const filters: Filters = {
    q: get("q"),
    category: get("category"),
    difficulty: get("difficulty"),
    language: get("language"),
    platform: get("platform"),
    sort: (get("sort") as Filters["sort"]) ?? "stars",
  };
  const results = filterTools(tools, filters);
  const languages = [...new Set(tools.map((t) => t.language))]
    .filter((l) => l !== "—")
    .sort();
  const platforms = [...new Set(tools.flatMap((t) => t.platforms))].sort();
  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ ls ./tools</p>
      <h1 className="heading animate-rise mt-2 text-4xl sm:text-5xl" style={{ animationDelay: "60ms" }}>
        All <span className="text-gradient">tools</span>
      </h1>
      <p className="mt-2 max-w-2xl text-mist-300">
        {tools.length} open-source security tools, curated from GitHub.
        Filter by what you need, then open a tool for install commands and
        usage examples.
      </p>

      <div className="sticky top-20 z-30 mt-8 rounded-3xl border border-ink-700/70 bg-ink-950/70 p-3 shadow-card backdrop-blur-xl">
        <Suspense
          fallback={
            <div className="space-y-3" aria-hidden="true">
              <div className="skeleton h-12" />
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="skeleton h-11" />
                ))}
              </div>
            </div>
          }
        >
          <ToolFilters
            categories={categories}
            languages={languages}
            platforms={platforms}
          />
        </Suspense>
      </div>

      <p className="mt-6 font-mono text-[13px] text-mist-500">
        {results.length} {results.length === 1 ? "result" : "results"}
        {filters.q && (
          <>
            {" "}
            for <span className="text-phosphor-300">“{filters.q}”</span>
          </>
        )}
      </p>

      {results.length === 0 ? (
        <div className="glass mt-6 rounded-3xl border-dashed px-6 py-16 text-center">
          <p className="font-display text-xl font-bold text-mist-100">
            404 — no tools match that query
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-mist-500">
            Try a broader search, clear a filter, or submit the tool you were
            looking for so it joins the atlas.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/tools" className="btn-ghost">
              Clear filters
            </Link>
            <Link href="/submit" className="btn-primary">
              Submit a tool
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((tool, i) => (
            <Reveal key={tool.slug} delay={(i % 3) * 70} className="h-full">
              <ToolCard tool={tool} categoryName={categoryName(tool.category)} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
