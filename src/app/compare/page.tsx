import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CompareEngine from "@/components/CompareEngine";
import Reveal from "@/components/Reveal";
import { COMPARISONS } from "@/lib/comparisons";
import { getCategories, getTools } from "@/lib/data";

export const metadata: Metadata = {
  title: "Compare Hacking Tools — Any Two or Three, Side by Side",
  description:
    "Compare any 2–3 open-source hacking tools side by side: purpose, difficulty, platforms, install commands, strengths, limitations and who each is best for. Plus verdict-first head-to-heads: ffuf vs Gobuster, Hydra vs John, Subfinder vs Amass.",
  openGraph: {
    title: "Compare Tools · HackAtlas",
    description:
      "Pick any two or three tools from the atlas and line them up — differences highlighted, no fake winner, shareable link.",
    url: "https://hackatlas.me/compare",
  },
};

function EngineFallback() {
  return (
    <div
      className="glass rounded-2xl p-6"
      role="status"
      aria-label="Loading the comparison engine"
    >
      <div className="skeleton h-6 w-44" />
      <div className="skeleton mt-4 h-11 w-full" />
      <div className="mt-5 flex gap-2">
        <div className="skeleton h-7 w-32 rounded-full" />
        <div className="skeleton h-7 w-36 rounded-full" />
        <div className="skeleton h-7 w-28 rounded-full" />
      </div>
      <p className="mt-4 font-mono text-[12px] text-mist-500">
        Loading the comparison engine…
      </p>
    </div>
  );
}

export default async function CompareIndexPage() {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const categoryNames = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ diff --tools</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-5xl"
        style={{ animationDelay: "60ms" }}
      >
        Compare any tools. <span className="text-gradient">No fake winner.</span>
      </h1>
      <p className="mt-3 max-w-2xl text-mist-300">
        Line up any two or three tools from the atlas — purpose, difficulty,
        platforms, install and usage commands, honest strengths and
        limitations, and who each one is best for. Differences are
        highlighted; the decision stays yours. Share the URL and the
        comparison travels with it.
      </p>

      <section aria-label="Compare any tools" className="mt-10">
        <Suspense fallback={<EngineFallback />}>
          <CompareEngine tools={tools} categoryNames={categoryNames} />
        </Suspense>
      </section>

      <section aria-labelledby="verdicts-heading" className="mt-20">
        <p className="eyebrow">$ diff --tools --verdict</p>
        <h2 id="verdicts-heading" className="heading mt-2 text-3xl sm:text-4xl">
          Verdicts, not <span className="text-gradient">feature dumps</span>
        </h2>
        <p className="mt-3 max-w-2xl text-mist-300">
          For the classic either/or questions, we go further: each head-to-head
          ends in a decision rule you can act on — because &quot;it
          depends&quot; is not guidance.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COMPARISONS.map((c, i) => (
            <Reveal key={c.slug} delay={i * 80} className="h-full">
              <Link
                href={`/compare/${c.slug}`}
                className="card-sheen glass group flex h-full flex-col rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-phosphor-300">
                  Head to head
                </span>
                <span className="mt-2 font-display text-2xl font-bold text-mist-100">
                  {c.title}
                </span>
                <span className="mt-2 flex-1 text-sm text-mist-300">
                  {c.question}
                </span>
                <span className="mt-4 font-mono text-xs text-phosphor-300">
                  Read the verdict →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Read “Best for” first",
            body: "Most tool choices are job choices. If the best-for row does not match the job in front of you, stars and features will not save the pick.",
          },
          {
            title: "Limitations are the spec",
            body: "Every tool here has a failure mode — noise, scope, hardware, authorisation. Knowing it before you run the tool is the difference between a result and an incident.",
          },
          {
            title: "Then learn the commands",
            body: "Once you know which tool fits, the Command Academy teaches the shell and networking commands underneath it — flag by flag, with safe synthetic examples.",
          },
        ].map((card) => (
          <div key={card.title} className="glass rounded-2xl p-6">
            <h3 className="font-display text-lg font-bold text-mist-100">{card.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mist-300">{card.body}</p>
          </div>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/academy" className="btn-primary">
          Open the Command Academy →
        </Link>
        <Link href="/tools" className="btn-ghost">
          Browse all {tools.length} tools
        </Link>
      </div>
    </div>
  );
}
