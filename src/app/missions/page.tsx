import type { Metadata } from "next";
import Link from "next/link";
import MissionPlanner from "@/components/MissionPlanner";
import LearnMissionCards from "@/components/learn/LearnMissionCards";
import { COMPARISONS } from "@/lib/comparisons";

export const metadata: Metadata = {
  title: "Mission Planner — Goal-to-Workflow Arsenal Builder",
  description:
    "Pick a goal — bug bounty recon, web app audit, OSINT, network assessment, password audit — and HackAtlas builds a chained, step-by-step workflow with exact commands for your target. Export as a script or checklist.",
  openGraph: {
    title: "HackAtlas Mission Planner",
    description:
      "Tools are on GitHub. The flow isn't. Turn a goal into an ordered, explained mission plan with target-filled commands.",
  },
};

export default function MissionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ ./hackatlas --plan-mission</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-6xl"
        style={{ animationDelay: "60ms" }}
      >
        Tools are on GitHub.
        <br />
        The <span className="text-gradient">flow</span> isn&apos;t.
      </h1>
      <p className="mt-4 max-w-3xl text-lg text-mist-300">
        Anyone can download Nmap. Knowing what to run first, what to run
        next, why, and what to do with the output — that&apos;s the part
        nobody hands you. Pick a mission, aim it at your target, and get a
        chained plan built from the atlas: exact commands, expected output,
        pro tips, exportable as a script.
      </p>


      {/* Two paths: plan a workflow, or learn the theory behind it. */}
      <section aria-label="Plan or learn" className="mt-10 grid gap-4 md:grid-cols-2">
        <a
          href="#planner"
          className="card-sheen glass group rounded-2xl p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-phosphor-300">
            Path 01 · Do
          </p>
          <span className="heading mt-2 block text-2xl">Plan a mission</span>
          <span className="mt-2 block text-sm leading-relaxed text-mist-300">
            You have a goal and an authorised target. The Mission Planner
            below chains catalog tools into an ordered workflow with exact
            commands, expected output and an exportable script.
          </span>
          <span className="mt-4 block font-mono text-xs text-phosphor-300">
            Jump to the planner ↓
          </span>
        </a>
        <Link
          href="/missions/learn"
          className="card-sheen glass group rounded-2xl p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-signal-300">
            Path 02 · Learn
          </p>
          <span className="heading mt-2 block text-2xl">
            Mission Maps — learn first
          </span>
          <span className="mt-2 block text-sm leading-relaxed text-mist-300">
            New to this? Four beginner journeys — network analysis, OSINT,
            blue team operations and web security — teach the why behind
            the tools, with synthetic examples and a knowledge check per
            mission.
          </span>
          <span className="mt-4 block font-mono text-xs text-signal-300">
            Open Mission Maps →
          </span>
        </Link>
      </section>

      <div id="planner" className="mt-14 scroll-mt-24">
        <p className="eyebrow">$ ./hackatlas --mission-planner</p>
        <h2 className="heading mt-2 text-3xl">
          Mission <span className="text-gradient">Planner</span>
        </h2>
        <div className="mt-8">
          <MissionPlanner />
        </div>
      </div>

      <section className="mt-20">
        <p className="eyebrow">$ ./hackatlas --learn</p>
        <h2 className="heading mt-2 text-3xl">
          Or learn it properly:{" "}
          <span className="text-gradient">Mission Maps</span>
        </h2>
        <p className="mt-3 max-w-3xl text-mist-300">
          Beginner journeys with progress tracking and knowledge checks.
          Finish one, then come back and plan with intent.
        </p>
        <div className="mt-6">
          <LearnMissionCards compact />
        </div>
        <p className="mt-4 font-mono text-sm">
          <Link
            href="/missions/learn"
            className="text-phosphor-300 underline-offset-4 hover:underline"
          >
            See all learning missions →
          </Link>
        </p>
      </section>

      <section className="mt-20">
        <p className="eyebrow">$ diff --tools</p>
        <h2 className="heading mt-2 text-3xl">
          Torn between two tools? <span className="text-gradient">Verdicts.</span>
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {COMPARISONS.map((c) => (
            <Link
              key={c.slug}
              href={`/compare/${c.slug}`}
              className="card-sheen glass group rounded-2xl p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="font-display text-lg font-bold text-mist-100">
                {c.title}
              </span>
              <span className="mt-1 block text-sm text-mist-300">
                {c.question}
              </span>
              <span className="mt-3 block font-mono text-xs text-phosphor-300">
                Read the verdict →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
