import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getTools } from "@/lib/data";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse open-source ethical hacking tools by territory: recon, web testing, network, password auditing, wireless, forensics, exploitation, and defense.",
};

export default async function CategoriesPage() {
  const [categories, tools] = await Promise.all([getCategories(), getTools()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        $ ls ./categories
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Categories
      </h1>
      <p className="mt-2 max-w-2xl text-mist-300">
        Nine territories of the security landscape. Pick one and start
        exploring the tools that rule it.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const inCategory = tools.filter((t) => t.category === category.slug);
          const top = [...inCategory].sort((a, b) => b.stars - a.stars)[0];
          return (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group rounded-xl border border-ink-700 bg-ink-850 p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-phosphor-500/50 hover:shadow-glow"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-phosphor-500/30 bg-ink-900 font-mono text-xl text-phosphor-400">
                {category.icon}
              </span>
              <h2 className="mt-4 font-mono text-lg font-bold group-hover:text-phosphor-300">
                {category.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-mist-500">
                {category.description}
              </p>
              <p className="mt-4 font-mono text-xs text-mist-500">
                {inCategory.length} tools
                {top && (
                  <>
                    {" · top: "}
                    <span className="text-amber2-400">{top.name}</span>
                  </>
                )}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
