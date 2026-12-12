import type { Metadata } from "next";
import Link from "next/link";
import MissionPlanner from "@/components/MissionPlanner";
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

      <div className="mt-12">
        <MissionPlanner />
      </div>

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
