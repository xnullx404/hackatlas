import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { COMPARISONS } from "@/lib/comparisons";

export const metadata: Metadata = {
  title: "Tool Comparisons — Verdicts, Not Feature Dumps",
  description:
    "ffuf vs Gobuster, Hydra vs John the Ripper, Subfinder vs Amass. Which open-source hacking tool should you use, for what, and why — decided in one screen.",
};

export default function CompareIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ diff --tools</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-5xl"
        style={{ animationDelay: "60ms" }}
      >
        Verdicts, not <span className="text-gradient">feature dumps</span>
      </h1>
      <p className="mt-3 max-w-2xl text-mist-300">
        Two tools, one job, zero time. Each comparison ends in a decision
        rule you can act on — because &quot;it depends&quot; is not guidance.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
    </div>
  );
}
