import type { Metadata } from "next";
import Link from "next/link";
import LearnMissionCards from "@/components/learn/LearnMissionCards";
import { LEARNING_MISSIONS } from "@/lib/learning-missions";

export const metadata: Metadata = {
  title: "Mission Maps — Learn Security Step by Step",
  description:
    "Four beginner learning journeys: Network Analysis, OSINT Fundamentals, Blue Team Operations and Web Security Fundamentals. Plain-words steps, synthetic examples, catalog tools and a knowledge check per mission — progress saved as you go.",
  openGraph: {
    title: "HackAtlas Mission Maps — Learn",
    description:
      "Structured beginner journeys through network analysis, OSINT, blue team operations and web security, with progress tracking and knowledge checks.",
    url: "https://hackatlas.me/missions/learn",
  },
};

export default function LearnIndexPage() {
  const totalSteps = LEARNING_MISSIONS.reduce(
    (sum, m) => sum + m.steps.length,
    0,
  );
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ ./hackatlas --learn</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-6xl"
        style={{ animationDelay: "60ms" }}
      >
        Mission <span className="text-gradient">Maps</span>
      </h1>
      <p className="mt-4 max-w-3xl text-lg text-mist-300">
        The planner tells you what to run. Mission Maps teach you why it
        works. Four beginner journeys — {totalSteps} steps in total — each
        with plain-words explanations, synthetic examples you can safely
        copy, the catalog tools that belong in the story, and a knowledge
        check at the end. Progress saves on this device, and to your
        account when you are signed in.
      </p>
      <p className="mt-3 font-mono text-sm text-mist-500">
        Already know the theory?{" "}
        <Link
          href="/missions#planner"
          className="text-phosphor-300 underline-offset-4 hover:underline"
        >
          Plan a mission instead →
        </Link>
      </p>

      <div className="mt-12">
        <LearnMissionCards />
      </div>

      <section className="glass mt-14 rounded-2xl p-6 sm:p-8">
        <p className="eyebrow">$ cat ./rules-of-engagement</p>
        <h2 className="heading mt-2 text-2xl">Learn on your own systems</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-mist-300">
          Every example in Mission Maps is synthetic, uses reserved
          documentation addresses (example.com, 203.0.113.0/24), or is
          aimed at your own machine and accounts. Capturing traffic,
          scanning, and active testing are for systems you own or have
          explicit written permission to test — that line is what separates
          a security professional from a liability.
        </p>
      </section>
    </div>
  );
}
