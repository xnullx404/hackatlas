import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import {
  ArrowRightIcon,
  CategoryIcon,
  StarIcon,
  categoryAccent,
} from "@/components/icons";
import { getCategories, getTools } from "@/lib/data";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse open-source ethical hacking tools by territory: recon, web testing, network, password auditing, wireless, forensics, exploitation, and defense.",
};

export default async function CategoriesPage() {
  const [categories, tools] = await Promise.all([getCategories(), getTools()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ ls ./categories</p>
      <h1 className="heading animate-rise mt-2 text-4xl sm:text-5xl" style={{ animationDelay: "60ms" }}>
        The <span className="text-gradient">territories</span>
      </h1>
      <p className="mt-2 max-w-2xl text-mist-300">
        Nine territories of the security landscape. Pick one and start
        exploring the tools that rule it.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, i) => {
          const inCategory = tools.filter((t) => t.category === category.slug);
          const top = [...inCategory].sort((a, b) => b.stars - a.stars)[0];
          const accent = categoryAccent(category.slug);
          return (
            <Reveal key={category.slug} delay={(i % 3) * 80} className="h-full">
            <Link
              href={`/categories/${category.slug}`}
              className={`card-sheen group relative flex h-full flex-col rounded-2xl border border-ink-700/80 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-6 shadow-card backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-lift ${accent.ring}`}
            >
              <span className="relative flex items-center justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl border transition duration-300 group-hover:scale-110 ${accent.tile} ${accent.text}`}>
                  <CategoryIcon slug={category.slug} className="h-6 w-6" />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </span>
              <h2 className="relative mt-5 font-display text-xl font-bold tracking-tight transition group-hover:text-phosphor-300">
                {category.name}
              </h2>
              <p className="relative mt-1.5 flex-1 text-sm leading-relaxed text-mist-500">
                {category.description}
              </p>
              <p className="relative mt-5 flex items-center gap-2 font-mono text-xs text-mist-500">
                {inCategory.length} tools
                {top && (
                  <>
                    <span className="text-mist-700">·</span>
                    <span className="inline-flex items-center gap-1 text-amber2-400">
                      <StarIcon className="h-3 w-3" />
                      {top.name}
                    </span>
                  </>
                )}
                <ArrowRightIcon className="ml-auto h-4 w-4 -translate-x-1 text-phosphor-400 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
              </p>
            </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
