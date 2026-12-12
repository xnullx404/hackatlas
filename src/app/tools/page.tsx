import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import ToolCard from "@/components/ToolCard";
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        $ ls ./tools
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        All tools
      </h1>
      <p className="mt-2 max-w-2xl text-mist-300">
        {tools.length} open-source security tools, curated from GitHub.
        Filter by what you need, then open a tool for install commands and
        usage examples.
      </p>

      <div className="mt-8">
        <Suspense>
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
        <div className="mt-6 rounded-xl border border-dashed border-ink-600 bg-ink-850 px-6 py-16 text-center">
          <p className="font-mono text-lg text-mist-300">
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
          {results.map((tool) => (
            <ToolCard
              key={tool.slug}
              tool={tool}
              categoryName={categoryName(tool.category)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
