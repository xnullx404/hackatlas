import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CommandBlock from "@/components/CommandBlock";
import { COMPARISONS, getComparison } from "@/lib/comparisons";
import { getMission } from "@/lib/missions";

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = getComparison(slug);
  if (!c) return {};
  return {
    title: `${c.title} — Which Should You Use?`,
    description: c.verdict.slice(0, 160),
    openGraph: { title: c.title, description: c.question },
  };
}

export default async function ComparisonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = getComparison(slug);
  if (!c) notFound();
  const mission = getMission(c.relatedMission);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ diff {c.toolA} {c.toolB}</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-5xl"
        style={{ animationDelay: "60ms" }}
      >
        {c.nameA} <span className="text-gradient">vs</span> {c.nameB}
      </h1>
      <p className="mt-3 text-lg text-mist-300">{c.question}</p>

      <section className="glass mt-8 rounded-2xl p-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-phosphor-300">
          The verdict
        </h2>
        <p className="mt-3 leading-relaxed text-mist-100">{c.verdict}</p>
        <p className="mt-4 rounded-xl border border-amber2-500/30 bg-amber2-500/5 px-4 py-3 font-mono text-sm text-amber2-300">
          Rule of thumb · {c.ruleOfThumb}
        </p>
      </section>

      <section className="mt-10 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink-600 font-mono text-xs uppercase tracking-widest text-mist-500">
              <th className="py-3 pr-4">Dimension</th>
              <th className="py-3 pr-4">
                <Link href={`/tools/${c.toolA}`} className="text-phosphor-300 hover:underline">
                  {c.nameA}
                </Link>
              </th>
              <th className="py-3">
                <Link href={`/tools/${c.toolB}`} className="text-signal-300 hover:underline">
                  {c.nameB}
                </Link>
              </th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r.dimension} className="border-b border-ink-700/60 align-top">
                <td className="py-3.5 pr-4 font-mono text-xs uppercase tracking-wider text-mist-300">
                  {r.dimension}
                </td>
                <td className={`py-3.5 pr-4 ${r.winner === "a" ? "text-mist-100" : "text-mist-300"}`}>
                  {r.winner === "a" && <span className="mr-1.5 text-phosphor-400">◆</span>}
                  {r.a}
                </td>
                <td className={`py-3.5 ${r.winner === "b" ? "text-mist-100" : "text-mist-300"}`}>
                  {r.winner === "b" && <span className="mr-1.5 text-signal-400">◆</span>}
                  {r.b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 font-mono text-[11px] text-mist-500">◆ = wins that dimension</p>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {[
          { name: c.nameA, slug: c.toolA, items: c.chooseA, cmd: c.commandA, accent: "text-phosphor-300" },
          { name: c.nameB, slug: c.toolB, items: c.chooseB, cmd: c.commandB, accent: "text-signal-300" },
        ].map((side) => (
          <div key={side.slug} className="glass rounded-2xl p-6">
            <h2 className={`font-display text-xl font-bold ${side.accent}`}>
              Choose {side.name} when…
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-mist-300">
              {side.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-phosphor-400">▸</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <CommandBlock title={`${side.slug} · bash`} command={side.cmd} />
            </div>
            <Link
              href={`/tools/${side.slug}`}
              className="mt-4 inline-block font-mono text-xs text-phosphor-300 hover:underline"
            >
              Full {side.name} profile →
            </Link>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="heading text-2xl">Asked constantly</h2>
        <div className="mt-5 space-y-4">
          {c.faq.map((f) => (
            <div key={f.q} className="glass rounded-2xl p-5">
              <h3 className="font-display font-bold text-mist-100">{f.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-mist-300">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {mission && (
        <section className="glass card-sheen mt-12 rounded-2xl p-6 text-center">
          <p className="eyebrow">$ ./plan --mission {mission.slug}</p>
          <h2 className="heading mt-2 text-2xl">
            See both tools in a real workflow
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-mist-300">
            The {mission.name} mission chains catalog tools step by step —
            with exact commands for your target.
          </p>
          <Link href={`/missions?mission=${mission.slug}`} className="btn-primary mt-5 inline-block">
            Open the Mission Planner →
          </Link>
        </section>
      )}
    </div>
  );
}
