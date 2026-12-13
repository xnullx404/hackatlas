import Link from "next/link";
import CountUp from "@/components/CountUp";
import HeroSearch from "@/components/HeroSearch";
import HeroTerminal from "@/components/HeroTerminal";
import Reveal from "@/components/Reveal";
import ToolCard from "@/components/ToolCard";
import GraphPreview from "@/components/home/GraphPreview";
import IntelligenceTeaser, {
  type IntelligenceHighlight,
} from "@/components/home/IntelligenceTeaser";
import SectionHeading from "@/components/home/SectionHeading";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BookIcon,
  CategoryIcon,
  CompassIcon,
  GithubIcon,
  StarIcon,
  TerminalIcon,
  categoryAccent,
} from "@/components/icons";
import { getCategories, getTools } from "@/lib/data";
import { formatStars, type Tool } from "@/lib/types";

/* Bento spans for the category territories (lg, 6-col grid) */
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

  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;
  const countFor = (slug: string) =>
    tools.filter((t) => t.category === slug).length;
  const starsFor = (slug: string) =>
    tools
      .filter((t) => t.category === slug)
      .reduce((sum, t) => sum + t.stars, 0);

  /* ── Real catalog numbers (no invented stats) ── */
  const totalStars = tools.reduce((sum, t) => sum + t.stars, 0);
  const languages = [
    ...new Set(tools.map((t) => t.language).filter((l) => l && l !== "—")),
  ];
  const beginnerCount = tools.filter((t) => t.difficulty === "Beginner").length;
  const byStars = [...tools].sort((a, b) => b.stars - a.stars);
  const mostStarred = byStars[0];
  const marqueeTools = byStars.slice(0, 18);
  const topRepos = byStars.slice(0, 5);

  /* Popular categories = most indexed tools first */
  const popularCategories = [...categories].sort(
    (a, b) => countFor(b.slug) - countFor(a.slug) || a.sort_order - b.sort_order,
  );
  const largestCategory = popularCategories[0];

  const languageCounts = languages
    .map((language) => ({
      language,
      count: tools.filter((t) => t.language === language).length,
    }))
    .sort((a, b) => b.count - a.count);
  const topLanguage = languageCounts[0];

  const highlights: IntelligenceHighlight[] = [
    ...(mostStarred
      ? [
          {
            label: "Most-starred project",
            value: mostStarred.name,
            detail: `${formatStars(mostStarred.stars)} GitHub stars · ${categoryName(mostStarred.category)}`,
            href: `/tools/${mostStarred.slug}`,
          },
        ]
      : []),
    ...(largestCategory
      ? [
          {
            label: "Largest territory",
            value: largestCategory.name,
            detail: `${countFor(largestCategory.slug)} tools · ${formatStars(starsFor(largestCategory.slug))} combined stars`,
            href: `/categories/${largestCategory.slug}`,
          },
        ]
      : []),
    ...(topLanguage
      ? [
          {
            label: "Dominant language",
            value: topLanguage.language,
            detail: `${topLanguage.count} of ${tools.length} indexed tools are written in ${topLanguage.language}`,
            href: `/tools?language=${encodeURIComponent(topLanguage.language)}`,
          },
        ]
      : []),
    ...(tools.length > 0
      ? [
          {
            label: "Beginner on-ramp",
            value: `${beginnerCount} tools`,
            detail: "Rated beginner-friendly in the catalog — start here, then level up",
            href: "/tools?difficulty=Beginner",
          },
        ]
      : []),
  ];

  /* Graph preview anchors: most-starred tool per category */
  const graphNodes = categories
    .map((category) => {
      const anchor = byStars.find((t) => t.category === category.slug);
      return anchor
        ? { name: anchor.name, category: category.name }
        : null;
    })
    .filter((n): n is { name: string; category: string } => n !== null);

  /*
   * "Recently added" only when the catalog actually carries timestamps.
   * The seed catalog has none, so fall back to featured tools — one per
   * category first, for spread — under an honest heading.
   */
  const dated = tools.filter((t) => t.created_at);
  const hasRecency = dated.length >= 3;
  let showcase: Tool[];
  if (hasRecency) {
    showcase = [...dated]
      .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))
      .slice(0, 6);
  } else {
    const featured = byStars.filter((t) => t.featured);
    const seenCategories = new Set<string>();
    const diverse = featured.filter((t) => {
      if (seenCategories.has(t.category)) return false;
      seenCategories.add(t.category);
      return true;
    });
    showcase = [
      ...diverse,
      ...featured.filter((t) => !diverse.includes(t)),
    ].slice(0, 6);
  }

  const stats = [
    {
      value: tools.length,
      format: "plain" as const,
      label: "tools indexed",
      tone: "text-phosphor-300",
    },
    {
      value: categories.length,
      format: "plain" as const,
      label: "categories mapped",
      tone: "text-signal-300",
    },
    {
      value: totalStars,
      format: "stars" as const,
      label: "combined GitHub stars",
      tone: "text-amber2-400",
    },
    {
      value: languages.length,
      format: "plain" as const,
      label: "languages represented",
      tone: "text-mist-100",
    },
  ];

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
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_22%_0%,rgba(23,224,110,0.14),transparent_65%),radial-gradient(ellipse_45%_50%_at_88%_30%,rgba(34,184,216,0.09),transparent_65%)]"
        />
        <span
          aria-hidden="true"
          className="absolute left-4 top-4 hidden font-mono text-[10px] tracking-[0.22em] text-mist-500 lg:block"
        >
          LAT 27.7172° N
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-4 right-4 hidden font-mono text-[10px] tracking-[0.22em] text-mist-500 lg:block"
        >
          LON 85.3240° E
        </span>

        <div className="relative mx-auto grid max-w-shell items-center gap-14 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-12 lg:pb-20 lg:pt-24">
          <div className="lg:col-span-7">
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-phosphor-500/30 bg-phosphor-500/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.24em] text-phosphor-300 backdrop-blur">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rotate-45 bg-phosphor-400"
              />
              Open-source cybersecurity intelligence
            </p>
            <h1
              className="animate-rise mt-6 font-display text-5xl font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "80ms" }}
            >
              Explore the Open-Source
              <br />
              Security <span className="text-gradient">Ecosystem.</span>
            </h1>
            <p
              className="animate-rise mt-6 max-w-xl text-base leading-relaxed text-mist-300 sm:text-lg"
              style={{ animationDelay: "160ms" }}
            >
              Discover cybersecurity tools, track project health, explore
              connected technologies and learn through interactive missions.
            </p>
            <div
              className="animate-rise mt-8 flex flex-wrap gap-3"
              style={{ animationDelay: "240ms" }}
            >
              <Link href="/intelligence" className="btn-primary px-6 py-3">
                Explore Intelligence
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/tools" className="btn-ghost px-6 py-3">
                Browse Tools
              </Link>
            </div>
            <div className="animate-rise mt-8" style={{ animationDelay: "320ms" }}>
              <HeroSearch />
            </div>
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
        {marqueeTools.length > 0 && (
          <div className="relative border-t border-ink-700/60 bg-ink-950/60 py-3.5 backdrop-blur">
            <div className="marquee-mask overflow-hidden">
              <div className="flex w-max animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
                {[...marqueeTools, ...marqueeTools].map((tool, i) => (
                  <Link
                    key={`${tool.slug}-${i}`}
                    href={`/tools/${tool.slug}`}
                    className="flex shrink-0 items-center gap-2 font-mono text-[13px] text-mist-400 transition hover:text-phosphor-300"
                    aria-hidden={i >= marqueeTools.length}
                    tabIndex={i >= marqueeTools.length ? -1 : undefined}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rotate-45 bg-phosphor-500/70"
                    />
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
        )}
      </section>

      {/* ── 01 · Ecosystem stats ─────────────────────────────── */}
      <section
        aria-label="Ecosystem statistics"
        className="section-shell pt-14"
      >
        <Reveal>
          <p className="eyebrow">01 / the ecosystem, by the numbers</p>
          <dl className="mt-5 grid grid-cols-2 divide-ink-700/70 rounded-2xl border border-ink-700/80 bg-ink-900/60 backdrop-blur max-lg:gap-px lg:grid-cols-4 lg:divide-x">
            {stats.map((stat) => (
              <div key={stat.label} className="px-5 py-6 sm:px-7">
                <dd
                  className={`flex items-center gap-1.5 font-display text-4xl font-bold tracking-tight ${stat.tone}`}
                >
                  {stat.format === "stars" && <StarIcon className="h-6 w-6" />}
                  <CountUp value={stat.value} format={stat.format} />
                </dd>
                <dt className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
          <p className="provenance mt-3">
            {"// counted from the indexed catalog at render time."}
          </p>
        </Reveal>
      </section>

      {/* ── 02 · Featured intelligence ───────────────────────── */}
      <section className="section-shell pt-16 sm:pt-20">
        <Reveal>
          <IntelligenceTeaser highlights={highlights} />
        </Reveal>
      </section>

      {/* ── 03 · Most-starred repositories ───────────────────── */}
      <section className="section-shell pt-16 sm:pt-20">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="repository rankings"
            title={
              <>
                Most-starred <span className="text-gradient">repositories</span>
              </>
            }
            description="The projects carrying the most community weight in the catalog, ranked by GitHub stars."
            link={{ href: "/tools", label: `view all ${tools.length} tools` }}
          />
        </Reveal>
        <Reveal delay={100}>
          {topRepos.length > 0 ? (
            <ol className="glass mt-8 divide-y divide-ink-700/60 overflow-hidden rounded-2xl">
              {topRepos.map((tool, i) => (
                <li key={tool.slug} className="flex items-stretch">
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="group flex min-w-0 flex-1 items-center gap-4 px-5 py-4 transition duration-200 hover:bg-ink-800/70"
                  >
                    <span className="font-display text-xl font-bold text-mist-500 transition group-hover:text-phosphor-400">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-base font-bold tracking-tight transition group-hover:text-phosphor-300">
                        {tool.name}
                      </span>
                      <span className="block truncate text-[13px] text-mist-400">
                        {tool.tagline}
                      </span>
                    </span>
                    <span className="hidden shrink-0 gap-2 md:flex">
                      <span className="chip">{categoryName(tool.category)}</span>
                      {tool.language !== "—" && (
                        <span className="chip">{tool.language}</span>
                      )}
                      <span className="chip hidden lg:inline-flex">
                        {tool.license}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm font-semibold text-amber2-400">
                      <StarIcon className="h-3.5 w-3.5" />
                      {formatStars(tool.stars)}
                    </span>
                  </Link>
                  <a
                    href={tool.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${tool.name} on GitHub (opens in a new tab)`}
                    className="flex shrink-0 items-center border-l border-ink-700/60 px-4 text-mist-400 transition hover:bg-ink-800/70 hover:text-phosphor-300"
                  >
                    <GithubIcon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <div className="empty-state mt-8">
              <p>No repositories indexed yet.</p>
            </div>
          )}
          <p className="provenance mt-3">
            {"// star counts from the current catalog snapshot — open a tool"}
            {" for its live GitHub page."}
          </p>
        </Reveal>
      </section>

      {/* ── 04 · Missions ────────────────────────────────────── */}
      <section className="section-shell pt-16 sm:pt-20">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="missions"
            title={
              <>
                Don&apos;t just collect tools.{" "}
                <span className="text-gradient">Run missions.</span>
              </>
            }
            description="Chain the atlas into an ordered plan for a real goal — or learn the tools step by step before you run them."
          />
        </Reveal>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <Reveal className="h-full">
            <div className="panel card-sheen relative flex h-full flex-col overflow-hidden p-7 sm:p-8">
              <div
                aria-hidden="true"
                className="bg-topo pointer-events-none absolute inset-0 opacity-50"
              />
              <div className="relative">
                <p className="eyebrow flex items-center gap-2">
                  <TerminalIcon className="h-4 w-4" />
                  mission planner
                </p>
                <h3 className="heading mt-2 text-2xl sm:text-3xl">
                  Tools are on GitHub.
                  <br />
                  The <span className="text-gradient">flow</span> isn&apos;t.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mist-300">
                  Pick a goal — bug bounty recon, web app audit, OSINT,
                  network assessment, password audit — and the planner chains
                  tools into an ordered plan: exact commands for your target,
                  why each step exists, what output to expect.
                </p>
              </div>
              <div className="relative mt-6 rounded-2xl border border-ink-600 bg-ink-950/80 p-5 font-mono text-xs leading-6 text-mist-300 shadow-terminal sm:text-[13px]">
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
              <div className="relative mt-6">
                <Link href="/missions" className="btn-primary">
                  Plan my mission
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="h-full">
            <div className="panel card-sheen relative flex h-full flex-col overflow-hidden p-7 sm:p-8">
              <div
                aria-hidden="true"
                className="bg-topo-2 pointer-events-none absolute inset-0 opacity-50"
              />
              <div className="relative">
                <p className="eyebrow flex items-center gap-2">
                  <BookIcon className="h-4 w-4" />
                  learn missions
                </p>
                <h3 className="heading mt-2 text-2xl sm:text-3xl">
                  Learn the tool
                  <br />
                  before you <span className="text-gradient">run it</span>.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mist-300">
                  Guided, hands-on missions that walk you through what a tool
                  does, how its commands fit together, and how to read its
                  output — in your own lab, at your own pace.
                </p>
              </div>
              <ol className="relative mt-6 space-y-3">
                {[
                  ["Understand", "what the tool is for and where it sits in a workflow"],
                  ["Configure", "the flags that matter, without the man-page wall"],
                  ["Run & read", "execute in a lab and interpret what comes back"],
                ].map(([step, detail], i) => (
                  <li
                    key={step}
                    className="flex items-start gap-4 rounded-xl border border-ink-700/80 bg-ink-950/60 px-4 py-3"
                  >
                    <span className="font-display text-lg font-bold text-signal-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm text-mist-300">
                      <strong className="font-display font-bold text-mist-100">
                        {step}
                      </strong>{" "}
                      — {detail}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="relative mt-6 flex flex-wrap items-center gap-4">
                <Link href="/missions/learn" className="btn-primary">
                  Start learning
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/academy"
                  className="group inline-flex items-center gap-1.5 font-mono text-sm text-mist-300 transition hover:text-phosphor-300"
                >
                  browse the Academy
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 05 · Tool graph preview ──────────────────────────── */}
      <section className="section-shell pt-16 sm:pt-20">
        <Reveal>
          <GraphPreview nodes={graphNodes} />
        </Reveal>
      </section>

      {/* ── 06 · Popular categories ──────────────────────────── */}
      <section className="section-shell pt-16 sm:pt-20">
        <Reveal>
          <SectionHeading
            index="06"
            eyebrow="territories"
            title={
              <>
                Popular <span className="text-gradient">categories</span>
              </>
            }
            description="The atlas, divided into territories — ranked by how many tools are indexed in each."
            link={{ href: "/categories", label: "all categories" }}
          />
        </Reveal>
        {popularCategories.length > 0 ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {popularCategories.map((category, i) => {
              const accent = categoryAccent(category.slug);
              const wide = i === popularCategories.length - 1;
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
                        className={`flex h-12 w-12 items-center justify-center rounded-xl border shadow-inset transition duration-300 group-hover:scale-110 ${accent.tile} ${accent.text}`}
                      >
                        <CategoryIcon slug={category.slug} className="h-6 w-6" />
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mist-500">
                        {String(i + 1).padStart(2, "0")} ·{" "}
                        {countFor(category.slug)} tools ·{" "}
                        {formatStars(starsFor(category.slug))}★
                      </span>
                    </div>
                    <div className="relative">
                      <h3 className="mt-5 font-display text-xl font-bold tracking-tight transition group-hover:text-phosphor-300">
                        {category.name}
                      </h3>
                      <p
                        className={`mt-1.5 text-sm leading-relaxed text-mist-400 ${
                          wide ? "max-w-2xl" : "line-clamp-2"
                        }`}
                      >
                        {category.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-mist-400 transition group-hover:text-phosphor-300">
                        enter territory
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <div className="empty-state mt-10">
            <CompassIcon className="h-8 w-8 text-mist-500" />
            <p>No categories charted yet.</p>
          </div>
        )}
      </section>

      {/* ── 07 · Recently added / featured ───────────────────── */}
      <section className="relative mt-16 border-y border-ink-700/60 bg-ink-900/50 sm:mt-20">
        <div
          aria-hidden="true"
          className="bg-topo-2 pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="section-shell py-16 sm:py-20">
          <Reveal>
            <SectionHeading
              index="07"
              eyebrow={hasRecency ? "new to the atlas" : "editor's picks"}
              title={
                hasRecency ? (
                  <>
                    Recently added{" "}
                    <span className="text-gradient">tools</span>
                  </>
                ) : (
                  <>
                    Featured across the{" "}
                    <span className="text-gradient">atlas</span>
                  </>
                )
              }
              description={
                hasRecency
                  ? "The latest tools to join the catalog."
                  : "Hand-picked standouts, spread across categories — a good first route through the ecosystem."
              }
              link={{ href: "/tools", label: `view all ${tools.length} tools` }}
            />
          </Reveal>
          {showcase.length > 0 ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((tool, i) => (
                <Reveal key={tool.slug} delay={(i % 3) * 90} className="h-full">
                  <ToolCard
                    tool={tool}
                    categoryName={categoryName(tool.category)}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-state mt-10">
              <p>No featured tools yet — the catalog is still being curated.</p>
              <Link
                href="/submit"
                className="font-mono text-sm text-phosphor-300 hover:underline"
              >
                Submit the first one →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── 08 · Community submissions ───────────────────────── */}
      <section className="section-shell py-16 sm:py-20">
        <Reveal>
          <div className="card-sheen noise relative overflow-hidden rounded-3xl border border-phosphor-500/30 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-7 shadow-card backdrop-blur sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-phosphor-500/15 blur-3xl"
            />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <p className="eyebrow">08 / contribute</p>
                <h2 className="heading mt-2 text-3xl sm:text-4xl">
                  Know a tool that belongs
                  <br />
                  on the <span className="text-gradient">map?</span>
                </h2>
                <p className="mt-4 max-w-xl text-mist-300">
                  The atlas grows with the community. Submit any open-source
                  security tool from GitHub — every submission is reviewed
                  before it joins the catalog, the graph, and the missions.
                </p>
                <p className="provenance mt-5">
                  {"// educational & authorized testing only — see the "}
                  <Link
                    href="/disclaimer"
                    className="text-amber2-400 underline-offset-4 hover:underline"
                  >
                    disclaimer
                  </Link>
                  .
                </p>
              </div>
              <div className="relative flex flex-col gap-3">
                <Link href="/submit" className="btn-primary w-full px-6 py-3.5">
                  Submit a tool
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link href="/about" className="btn-ghost w-full px-6 py-3.5">
                  About HackAtlas
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
