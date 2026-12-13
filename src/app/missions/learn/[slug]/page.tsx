import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MissionViewer from "@/components/learn/MissionViewer";
import {
  LEARNING_MISSIONS,
  getLearningMission,
} from "@/lib/learning-missions";

export function generateStaticParams() {
  return LEARNING_MISSIONS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const mission = getLearningMission(slug);
  if (!mission) return { title: "Mission not found" };
  return {
    title: `${mission.title} — Mission Map`,
    description: mission.description,
    openGraph: {
      title: `${mission.title} · HackAtlas Mission Maps`,
      description: mission.tagline,
      url: `https://hackatlas.me/missions/learn/${mission.slug}`,
    },
  };
}

export default async function LearnMissionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mission = getLearningMission(slug);
  if (!mission) notFound();

  const otherMissions = LEARNING_MISSIONS.filter((m) => m.slug !== slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-mist-500">
        <Link href="/missions" className="hover:text-phosphor-300">
          Missions
        </Link>{" "}
        /{" "}
        <Link href="/missions/learn" className="hover:text-phosphor-300">
          Learn
        </Link>{" "}
        / <span className="text-mist-300">{mission.title}</span>
      </nav>

      <p className="eyebrow animate-rise mt-6">
        $ ./hackatlas --learn {mission.slug}
      </p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-6xl"
        style={{ animationDelay: "60ms" }}
      >
        {mission.title}
      </h1>
      <p className="mt-2 font-mono text-sm" style={{ color: mission.accent }}>
        {mission.tagline}
      </p>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-mist-300">
        {mission.description}
      </p>

      <div className="mt-6 flex flex-wrap gap-2 font-mono text-xs">
        <span className="rounded-full border border-ink-600/80 bg-ink-850/70 px-3 py-1 text-mist-300">
          {mission.difficulty}
        </span>
        <span className="rounded-full border border-ink-600/80 bg-ink-850/70 px-3 py-1 text-mist-300">
          ~{mission.minutes} minutes
        </span>
        <span className="rounded-full border border-ink-600/80 bg-ink-850/70 px-3 py-1 text-mist-300">
          {mission.steps.length} steps + knowledge check
        </span>
      </div>

      <section aria-labelledby="objectives-heading" className="mt-8 max-w-3xl">
        <h2
          id="objectives-heading"
          className="font-mono text-xs uppercase tracking-[0.24em] text-mist-500"
        >
          By the end you will be able to
        </h2>
        <ul className="mt-3 space-y-2 text-mist-300">
          {mission.objectives.map((objective) => (
            <li key={objective} className="flex gap-2.5">
              <span aria-hidden="true" style={{ color: mission.accent }}>
                ▸
              </span>
              <span>{objective}</span>
            </li>
          ))}
        </ul>
      </section>

      <MissionViewer mission={mission} />

      {/* Server-rendered outline: useful for no-JS readers and search. */}
      <section aria-labelledby="outline-heading" className="mt-16 max-w-3xl">
        <h2 id="outline-heading" className="heading text-2xl">
          Mission outline
        </h2>
        <ol className="mt-4 space-y-2 text-mist-300">
          {mission.steps.map((s, i) => (
            <li key={s.heading} className="flex gap-3">
              <span className="font-mono text-sm text-mist-500">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{s.heading}</span>
            </li>
          ))}
          <li className="flex gap-3">
            <span className="font-mono text-sm text-mist-500">
              {String(mission.steps.length + 1).padStart(2, "0")}
            </span>
            <span>
              Knowledge check — {mission.quiz.length} questions with instant
              feedback
            </span>
          </li>
        </ol>
      </section>

      <section className="mt-16">
        <p className="eyebrow">$ ls ./missions/learn</p>
        <h2 className="heading mt-2 text-3xl">
          Other <span className="text-gradient">Mission Maps</span>
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {otherMissions.map((m) => (
            <Link
              key={m.slug}
              href={`/missions/learn/${m.slug}`}
              className="card-sheen glass group rounded-2xl p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                className="font-mono text-[11px] uppercase tracking-[0.24em]"
                style={{ color: m.accent }}
              >
                {m.difficulty} · ~{m.minutes} min
              </span>
              <span className="heading mt-1 block text-xl">{m.title}</span>
              <span className="mt-1 block text-sm text-mist-300">
                {m.tagline}
              </span>
              <span className="mt-3 block font-mono text-xs text-phosphor-300">
                Open mission →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
