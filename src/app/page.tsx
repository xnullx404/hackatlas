import Link from "next/link";
import CountUp from "@/components/CountUp";
import HeroSearch from "@/components/HeroSearch";
import HeroTerminal from "@/components/HeroTerminal";
import Reveal from "@/components/Reveal";
import ToolCard from "@/components/ToolCard";
import {
  ArrowRightIcon,
  CategoryIcon,
  StarIcon,
  categoryAccent,
} from "@/components/icons";
import { getCategories, getTools } from "@/lib/data";
import { formatStars } from "@/lib/types";

/* Bento spans for the 9 territories (lg, 6-col grid) */
const BENTO = [
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-6",
];

export default async function HomePage() {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const featured = tools.filter((t) => t.featured).slice(0, 6);
  const trending = [...tools].sort((a, b) => b.stars - a.stars).slice(0, 5);
  const totalStars = tools.reduce((sum, t) => sum + t.stars, 0);
  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;
  const countFor = (slug: string) =>
    tools.filter((t) => t.category === slug).length;
  const marqueeTools = [...tools].sort((a, b) => b.stars - a.stars).slice(0, 18);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="noise relative overflow-hidden border-b border-ink-700/60">
        <div
          aria-hidden="true"
          className="bg-topo pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_22%_0%,rgba(23,224,110,0.16),transparent_65%),radial-gradient(ellipse_45%_50%_at_88%_30%,rgba(34,184,216,0.10),transparent_65%)]"
        />
        {/* corner coordinates */}
        <span className="absolute left-4 top-4 hidden font-mono text-[10px] tracking-[0.22em] text-mist-700 lg:block">
          LAT 27.7172° N
        </span>
        <span className="absolute bottom-4 right-4 hidden font-mono text-[10px] tracking-[0.22em] text-mist-700 lg:block">
          LON 85.3240° E
        </span>

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-12 lg:pb-24 lg:pt-24">
          <div className="lg:col-span-7">
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-phosphor-500/30 bg-phosphor-500/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.24em] text-phosphor-300 backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-phosphor-400" />
              $ ./hackatlas --map-the-arsenal
            </p>
            <h1
              className="animate-rise mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "80ms" }}
            >
              Every open-source
              <br />
              hacking tool,
              <br />
              <span className="text-gradient">mapped.</span>
            </h1>
            <p
              className="animate-rise mt-6 max-w-xl text-base leading-relaxed text-mist-300 sm:text-lg"
              style={{ animationDelay: "160ms" }}
            >
              HackAtlas curates the best ethical hacking tools from GitHub —
              organized by category and difficulty, with install commands and
              real usage examples. Built for students, bug hunters, and
              defenders.
            </p>
            <div className="animate-rise mt-9" style={{ animationDelay: "240ms" }}>
              <HeroSearch />
            </div>
            <dl
              className="animate-rise mt-12 grid max-w-lg grid-cols-3 divide-x divide-ink-700/70 rounded-2xl border border-ink-700/80 bg-ink-900/60 backdrop-blur"
              style={{ animationDelay: "320ms" }}
            >
              <div className="px-4 py-4 text-center sm:text-left">
                <dt className="sr-only">tools indexed</dt>
                <dd className="font-display text-3xl font-bold text-phosphor-300">
                  <CountUp value={tools.length} />
                </dd>
                <dd className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">
                  tools indexed
                </dd>
              </div>
              <div className="px-4 py-4 text-center sm:text-left">
                <dt className="sr-only">categories</dt>
                <dd className="font-display text-3xl font-bold text-signal-300">
                  <CountUp value={categories.length} />
                </dd>
                <dd className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">
                  territories
                </dd>
              </div>
              <div className="px-4 py-4 text-center sm:text-left">
                <dt className="sr-only">combined stars</dt>
                <dd className="flex items-center justify-center gap-1.5 font-display text-3xl font-bold text-amber2-400 sm:justify-start">
                  <StarIcon className="h-5 w-5" />
                  <CountUp value={totalStars} format="stars" />
                </dd>
                <dd className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">
                  combined stars
                </dd>
              </div>
            </dl>
          </div>

          <div
            className="animate-rise lg:col-span-5"
            style={{ animationDelay: "220ms" }}
          >
            <div className="animate-float">
              <HeroTerminal />
            </div>
          </div>
        </div>

        {/* Tool marquee */}
        <div className="relative border-t border-ink-700/60 bg-ink-950/60 py-3.5 backdrop-blur">
          <div className="marquee-mask overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
              {[...marqueeTools, ...marqueeTools].map((tool, i) => (
                <Link
                  key={`${tool.slug}-${i}`}
                  href={`/tools/${tool.slug}`}
                  className="flex shrink-0 items-center gap-2 font-mono text-[13px] text-mist-500 transition hover:text-phosphor-300"
                  aria-hidden={i >= marqueeTools.length}
                  tabIndex={i >= marqueeTools.length ? -1 : undefined}
                >
                  <span className="h-1 w-1 rotate-45 bg-phosphor-500/70" />
                  {tool.name}
                  <span className="inline-flex items-center gap-1 text-amber2-400/90">
                    <StarIcon className="h-3 w-3" />
                    {formatStars(tool.stars)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Mission Planner (flagship) ───────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <Reveal>
          <div className="glass card-sheen relative overflow-hidden rounded-3xl p-7 sm:p-10">
            <div
              aria-hidden="true"
              className="bg-topo pointer-events-none absolute inset-0 opacity-60"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="eyebrow">$ ./hackatlas --plan-mission</p>
                <h2 className="heading mt-2 text-3xl sm:text-5xl">
                  Tools are on GitHub.
                  <br />
                  The <span className="text-gradient">flow</span> isn&apos;t.
                </h2>
                <p className="mt-4 max-w-xl text-mist-300">
                  Pick a goal — bug bounty recon, web app audit, OSINT,
                  network assessment, password audit — and the Mission
                  Planner chains the atlas into an ordered plan: exact
                  commands for your target, why each step exists, what
                  output to expect. Export it as a script.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/missions" className="btn-primary">
                    Plan my mission →
                  </Link>
                  <Link href="/compare" className="btn-ghost">
                    Tool verdicts
                  </Link>
                </div>
              </div>
              <div className="rounded-2xl border border-ink-600 bg-ink-950/80 p-5 font-mono text-xs leading-6 text-mist-300 shadow-terminal sm:text-[13px]">
                <p className="text-mist-500"># bug-bounty-recon · example.com</p>
                <p>
                  <span className="text-phosphor-300">1</span> subfinder -d
                  example.com <span className="text-mist-500">→ subs.txt</span>
                </p>
                <p>
                  <span className="text-phosphor-300">2</span> httpx
                  -tech-detect <span className="text-mist-500">→ live.txt</span>
                </p>
                <p>
                  <span className="text-phosphor-300">3</span> ffuf -u
                  https://example.com/FUZZ
                </p>
                <p>
                  <span className="text-phosphor-300">4</span> nuclei -l
                  live.txt -severity critical,high
                </p>
                <p className="mt-2 text-amber2-300">
                  → prioritised hosts + candidate vulns
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── Categories (bento) ───────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">01 / territories</p>
              <h2 className="heading mt-2 text-3xl sm:text-4xl">
                Browse by category
              </h2>
            </div>
            <Link
              href="/categories"
              className="group hidden shrink-0 items-center gap-1.5 font-mono text-sm text-mist-300 transition hover:text-phosphor-300 sm:inline-flex"
            >
              all categories
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {categories.map((category, i) => {
            const accent = categoryAccent(category.slug);
            const wide = i === categories.length - 1;
            return (
              <Reveal
                key={category.slug}
                delay={(i % 3) * 90}
                className={BENTO[i] ?? "lg:col-span-2"}
              >
                <Link
                  href={`/categories/${category.slug}`}
                  className={`card-sheen group relative flex h-full flex-col rounded-2xl border border-ink-700/80 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-6 shadow-card backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-lift ${accent.ring} ${
                    wide ? "sm:flex-row sm:items-center sm:gap-6" : ""
                  }`}
                >
                  <div className="relative flex items-center justify-between">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(234,246,239,0.07)] transition duration-300 group-hover:scale-110 ${accent.tile} ${accent.text}`}
                    >
                      <CategoryIcon slug={category.slug} className="h-6 w-6" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">
                      {String(i + 1).padStart(2, "0")} · {countFor(category.slug)}{" "}
                      tools
                    </span>
                  </div>
                  <div className="relative">
                    <h3 className="mt-5 font-display text-xl font-bold tracking-tight transition group-hover:text-phosphor-300">
                      {category.name}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed text-mist-500 ${
                        wide ? "max-w-2xl" : "line-clamp-2"
                      }`}
                    >
                      {category.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-mist-500 transition group-hover:text-phosphor-300">
                      enter territory
                      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── Featured ─────────────────────────────────────────── */}
      <section className="relative border-y border-ink-700/60 bg-ink-900/50">
        <div
          aria-hidden="true"
          className="bg-topo-2 pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <Reveal>
            <p className="eyebrow">02 / editor&apos;s picks</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
              <h2 className="heading text-3xl sm:text-4xl">Featured tools</h2>
              <Link
                href="/tools"
                className="group inline-flex items-center gap-1.5 font-mono text-sm text-mist-300 transition hover:text-phosphor-300"
              >
                view all {tools.length} tools
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tool, i) => (
              <Reveal key={tool.slug} delay={(i % 3) * 90} className="h-full">
                <ToolCard tool={tool} categoryName={categoryName(tool.category)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending + CTA ───────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Reveal>
              <p className="eyebrow">03 / most starred</p>
              <h2 className="heading mt-2 text-3xl sm:text-4xl">
                Trending on GitHub
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <ol className="glass mt-8 divide-y divide-ink-700/60 overflow-hidden rounded-2xl">
                {trending.map((tool, i) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="group flex items-center gap-4 px-5 py-4 transition duration-200 hover:bg-ink-800/70"
                    >
                      <span className="font-display text-xl font-bold text-mist-700 transition group-hover:text-phosphor-400">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-base font-bold tracking-tight transition group-hover:text-phosphor-300">
                          {tool.name}
                        </span>
                        <span className="block truncate text-[13px] text-mist-500">
                          {tool.tagline}
                        </span>
                      </span>
                      <span className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-mist-700 sm:block">
                        {categoryName(tool.category)}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm font-semibold text-amber2-400">
                        <StarIcon className="h-3.5 w-3.5" />
                        {formatStars(tool.stars)}
                      </span>
                      <ArrowRightIcon className="h-4 w-4 shrink-0 -translate-x-1 text-phosphor-400 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
          <div className="lg:col-span-2">
            <Reveal delay={160} className="h-full">
              <div className="card-sheen noise relative h-full overflow-hidden rounded-2xl border border-phosphor-500/30 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-7 shadow-card backdrop-blur">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-phosphor-500/15 blur-3xl"
                />
                <p className="eyebrow relative">contribute</p>
                <h2 className="heading relative mt-2 text-2xl">
                  Know a tool that belongs on the map?
                </h2>
                <p className="relative mt-3 text-sm leading-relaxed text-mist-300">
                  Submit any open-source security tool from GitHub. Every
                  submission is reviewed before it joins the atlas.
                </p>
                <Link href="/submit" className="btn-primary relative mt-6 w-full">
                  Submit a tool
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <p className="relative mt-5 font-mono text-xs leading-relaxed text-mist-700">
                  {"// educational & authorized testing only."}
                  <br />
                  {"// see the "}
                  <Link
                    href="/disclaimer"
                    className="text-amber2-400 underline-offset-4 hover:underline"
                  >
                    disclaimer
                  </Link>
                  .
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
