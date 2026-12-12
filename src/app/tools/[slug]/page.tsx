import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookmarkButton from "@/components/BookmarkButton";
import CommandBlock from "@/components/CommandBlock";
import ToolCard, { DifficultyBadge } from "@/components/ToolCard";
import {
  getCategories,
  getRelatedTools,
  getToolBySlug,
  getTools,
} from "@/lib/data";
import { formatStars } from "@/lib/types";

export async function generateStaticParams() {
  const tools = await getTools();
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) return { title: "Tool not found" };
  return {
    title: `${tool.name} — ${tool.tagline}`,
    description: tool.description,
    openGraph: {
      title: `${tool.name} · HackAtlas`,
      description: tool.tagline,
      url: `https://hackatlas.me/tools/${tool.slug}`,
    },
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) notFound();

  const [categories, related] = await Promise.all([
    getCategories(),
    getRelatedTools(tool),
  ]);
  const category = categories.find((c) => c.slug === tool.category);

  const facts: [string, string][] = [
    ["Category", category?.name ?? tool.category],
    ["Difficulty", tool.difficulty],
    ["Language", tool.language],
    ["License", tool.license],
    ["Platforms", tool.platforms.join(", ")],
    ["GitHub stars", `★ ${tool.stars.toLocaleString()} (${formatStars(tool.stars)})`],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <nav className="font-mono text-[13px] text-mist-500">
        <Link href="/tools" className="hover:text-phosphor-300">tools</Link>
        <span className="mx-2 text-mist-700">/</span>
        {category && (
          <>
            <Link
              href={`/categories/${category.slug}`}
              className="hover:text-phosphor-300"
            >
              {category.slug}
            </Link>
            <span className="mx-2 text-mist-700">/</span>
          </>
        )}
        <span className="text-phosphor-300">{tool.slug}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-3xl font-extrabold tracking-tight sm:text-4xl">
              {tool.name}
            </h1>
            <DifficultyBadge difficulty={tool.difficulty} />
            {tool.featured && (
              <span className="rounded-full bg-phosphor-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-phosphor-300">
                featured
              </span>
            )}
          </div>
          <p className="mt-3 text-lg leading-relaxed text-mist-300">
            {tool.tagline}
          </p>
          <p className="mt-5 leading-relaxed text-mist-300">
            {tool.description}
          </p>

          <h2 className="mt-10 font-mono text-sm font-bold uppercase tracking-[0.2em] text-phosphor-400">
            Install
          </h2>
          <div className="mt-3">
            <CommandBlock title="install" command={tool.install_command} />
          </div>

          <h2 className="mt-8 font-mono text-sm font-bold uppercase tracking-[0.2em] text-phosphor-400">
            Basic usage
          </h2>
          <div className="mt-3">
            <CommandBlock title="usage" command={tool.usage_example} />
          </div>

          <div className="mt-8 rounded-xl border border-amber2-500/30 bg-amber2-500/5 px-5 py-4 text-sm leading-relaxed text-mist-300">
            <span className="font-mono font-bold text-amber2-400">⚠ authorized use only.</span>{" "}
            Run {tool.name} only against systems you own or have explicit
            written permission to test — your lab, CTFs, or a scoped
            engagement. See the{" "}
            <Link href="/disclaimer" className="text-amber2-400 underline">
              disclaimer
            </Link>
            .
          </div>
        </div>

        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-ink-700 bg-ink-850 p-6 shadow-card">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist-500">
              Tool facts
            </p>
            <dl className="mt-4 space-y-3">
              {facts.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 border-b border-ink-700/60 pb-3 last:border-0 last:pb-0"
                >
                  <dt className="font-mono text-xs text-mist-500">{label}</dt>
                  <dd className="text-right font-mono text-[13px] text-mist-100">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <a
              href={tool.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-6 w-full"
            >
              View on GitHub ↗
            </a>
            <div className="mt-3">
              <BookmarkButton slug={tool.slug} toolName={tool.name} variant="detail" />
            </div>
            <p className="mt-3 break-all text-center font-mono text-[11px] text-mist-700">
              {tool.github_url.replace("https://github.com/", "github.com/")}
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight">
            Related tools
            {category && (
              <span className="ml-3 font-mono text-sm font-normal text-mist-500">
                in {category.name}
              </span>
            )}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ToolCard key={t.slug} tool={t} categoryName={category?.name} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
