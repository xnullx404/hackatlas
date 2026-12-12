import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import ToolCard from "@/components/ToolCard";
import { getCategories, getTools } from "@/lib/data";
import { formatStars } from "@/lib/types";

export default async function HomePage() {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const featured = tools.filter((t) => t.featured).slice(0, 6);
  const trending = [...tools].sort((a, b) => b.stars - a.stars).slice(0, 4);
  const totalStars = tools.reduce((sum, t) => sum + t.stars, 0);
  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;
  const countFor = (slug: string) =>
    tools.filter((t) => t.category === slug).length;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-700/70 bg-grid bg-grid">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(23,224,110,0.14),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <p className="animate-rise font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
            $ ./hackatlas --map-the-arsenal
            <span className="animate-blink">▊</span>
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            Every open-source hacking tool,{" "}
            <span className="text-phosphor-400">mapped.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-mist-300 sm:text-lg">
            HackAtlas curates the best ethical hacking tools from GitHub —
            organized by category and difficulty, with install commands and
            real usage examples. Built for students, bug hunters, and defenders.
          </p>
          <div className="mt-9">
            <HeroSearch />
          </div>
          <dl className="mx-auto mt-12 grid max-w-lg grid-cols-3 gap-4">
            {[
              { value: String(tools.length), label: "tools indexed" },
              { value: String(categories.length), label: "categories" },
              { value: `★ ${formatStars(totalStars)}`, label: "combined stars" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-ink-700 bg-ink-850/80 px-3 py-4"
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-mono text-2xl font-bold text-phosphor-300">
                  {stat.value}
                </dd>
                <dd className="mt-1 font-mono text-[11px] uppercase tracking-widest text-mist-500">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
              01 / territories
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Browse by category
            </h2>
          </div>
          <Link
            href="/categories"
            className="shrink-0 font-mono text-sm text-mist-300 hover:text-phosphor-300"
          >
            all categories →
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group rounded-xl border border-ink-700 bg-ink-850 p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-phosphor-500/50 hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-phosphor-500/30 bg-ink-900 font-mono text-lg text-phosphor-400">
                  {category.icon}
                </span>
                <span className="font-mono text-xs text-mist-500">
                  {countFor(category.slug)} tools
                </span>
              </div>
              <h3 className="mt-4 font-mono text-base font-bold group-hover:text-phosphor-300">
                {category.name}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-mist-500">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="border-y border-ink-700/70 bg-ink-900/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
            02 / editor&apos;s picks
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Featured tools
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tool) => (
              <ToolCard
                key={tool.slug}
                tool={tool}
                categoryName={categoryName(tool.category)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Trending + CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
              03 / most starred
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Trending on GitHub
            </h2>
            <ol className="mt-8 divide-y divide-ink-700 rounded-xl border border-ink-700 bg-ink-850">
              {trending.map((tool, i) => (
                <li key={tool.slug}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-ink-800"
                  >
                    <span className="font-mono text-lg font-bold text-mist-700 group-hover:text-phosphor-400">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm font-bold group-hover:text-phosphor-300">
                        {tool.name}
                      </span>
                      <span className="block truncate text-[13px] text-mist-500">
                        {tool.tagline}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-sm text-amber2-400">
                      ★ {formatStars(tool.stars)}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-phosphor-500/30 bg-ink-850 p-6 shadow-card">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
                contribute
              </p>
              <h2 className="mt-2 text-xl font-bold">
                Know a tool that belongs on the map?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-mist-300">
                Submit any open-source security tool from GitHub. Every
                submission is reviewed before it joins the atlas.
              </p>
              <Link href="/submit" className="btn-primary mt-5 w-full">
                Submit a tool →
              </Link>
              <p className="mt-4 font-mono text-xs leading-relaxed text-mist-700">
                // educational &amp; authorized testing only.
                <br />
                // see the{" "}
                <Link href="/disclaimer" className="text-amber2-400 hover:underline">
                  disclaimer
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
