import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToolCard from "@/components/ToolCard";
import { getCategories, getCategoryBySlug, getTools } from "@/lib/data";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: `${category.name} Tools`,
    description: category.description,
    openGraph: {
      title: `${category.name} Tools · HackAtlas`,
      description: category.description,
      url: `https://hackatlas.me/categories/${category.slug}`,
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const tools = (await getTools())
    .filter((t) => t.category === slug)
    .sort((a, b) => b.stars - a.stars);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <nav className="font-mono text-[13px] text-mist-500">
        <Link href="/categories" className="hover:text-phosphor-300">
          categories
        </Link>
        <span className="mx-2 text-mist-700">/</span>
        <span className="text-phosphor-300">{category.slug}</span>
      </nav>

      <div className="mt-6 flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-phosphor-500/30 bg-ink-850 font-mono text-2xl text-phosphor-400">
          {category.icon}
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl leading-relaxed text-mist-300">
            {category.description}
          </p>
          <p className="mt-2 font-mono text-[13px] text-mist-500">
            {tools.length} tools in this territory
          </p>
        </div>
      </div>

      {tools.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-ink-600 bg-ink-850 px-6 py-16 text-center">
          <p className="font-mono text-mist-300">
            No tools mapped here yet.
          </p>
          <Link href="/submit" className="btn-primary mt-5">
            Submit the first one
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
