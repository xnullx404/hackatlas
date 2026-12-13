import type { Metadata } from "next";
import Link from "next/link";
import AcademyExplorer from "@/components/academy/AcademyExplorer";
import {
  ACADEMY_CATEGORIES,
  ACADEMY_ENTRIES,
  academyCountByCategory,
  type AcademyCategory,
} from "@/lib/academy";

export const metadata: Metadata = {
  title: "Command Academy — Linux, Networking & Security Commands, Explained",
  description: `A searchable reference of ${ACADEMY_ENTRIES.length} essential commands across Linux fundamentals, networking, system administration, network diagnostics, defensive security and security analysis — flag-by-flag breakdowns, synthetic examples, common mistakes and safety notes.`,
  openGraph: {
    title: "Command Academy · HackAtlas",
    description:
      "Learn the commands underneath the tools: every flag explained, safe synthetic examples, real documentation links.",
    url: "https://hackatlas.me/academy",
  },
};

const CATEGORY_BLURBS: Record<AcademyCategory, string> = {
  "Linux Fundamentals": "Files, permissions, searching and text — the daily grammar of every Linux system.",
  Networking: "Interfaces, DNS, HTTP and reachability: how machines find and talk to each other.",
  "System Administration": "Processes, services, logs, disk and memory — keeping a server healthy.",
  "Network Diagnostics": "Sockets, packets, paths and TLS — proving where traffic actually breaks.",
  "Defensive Security": "Firewalls, banning, checksums, signatures and audits — hardening what you run.",
  "Security Analysis": "Triage unknown files, decode data, and scan only what you own or may test.",
};

export default function AcademyPage() {
  const counts = academyCountByCategory();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ man hackatlas-academy</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-5xl"
        style={{ animationDelay: "60ms" }}
      >
        Command <span className="text-gradient">Academy</span>
      </h1>
      <p className="mt-3 max-w-3xl text-lg text-mist-300">
        Tools come and go; the shell underneath them does not.{" "}
        {ACADEMY_ENTRIES.length} commands across six disciplines, each with a
        flag-by-flag breakdown, a synthetic example with realistic output, the
        mistakes everyone makes, and a link to the real documentation.
      </p>

      <div
        role="note"
        className="mt-8 rounded-2xl border border-amber2-500/30 bg-amber2-500/[0.05] px-5 py-4"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber2-400">
          Academy rule
        </p>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-mist-300">
          Nothing on this page executes. Every example uses invented hosts,
          users and files. Practise in your own lab or on machines you
          administer —{" "}
          <strong className="text-mist-100">
            never run diagnostic or security commands against systems you do
            not own or are not explicitly authorised to test.
          </strong>
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ACADEMY_CATEGORIES.map((cat) => (
          <div key={cat} className="glass rounded-2xl px-4 py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist-500">
              {cat}
            </dt>
            <dd className="mt-1 font-display text-3xl font-bold text-phosphor-300">
              {counts[cat]}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-label="Searchable command reference" className="mt-10">
        <AcademyExplorer />
      </section>

      <section aria-labelledby="academy-path-heading" className="mt-20">
        <p className="eyebrow">$ ./academy --path</p>
        <h2 id="academy-path-heading" className="heading mt-2 text-3xl">
          A sensible order to <span className="text-gradient">learn them</span>
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACADEMY_CATEGORIES.map((cat, i) => (
            <li key={cat} className="glass rounded-2xl p-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-phosphor-300">
                Stage {i + 1} · {counts[cat]} commands
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-mist-100">{cat}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-300">
                {CATEGORY_BLURBS[cat]}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-mist-500">
          Work top to bottom and each stage makes the next one legible:
          fundamentals give you the shell, networking gives you the map,
          administration keeps systems alive, diagnostics prove where traffic
          breaks, and only then do defensive and analysis commands have
          something solid to stand on.
        </p>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/compare" className="btn-primary">
          Compare the tools these commands support →
        </Link>
        <Link href="/tools" className="btn-ghost">
          Browse the tool catalog
        </Link>
      </div>
    </div>
  );
}
