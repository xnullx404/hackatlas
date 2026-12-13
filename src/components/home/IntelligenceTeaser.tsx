import Link from "next/link";
import { ArrowRightIcon, RadarIcon } from "@/components/icons";

export interface IntelligenceHighlight {
  label: string;
  value: string;
  detail: string;
  href: string;
}

/**
 * Featured-intelligence teaser. Highlights are derived from the indexed
 * catalog at render time (passed in by the homepage) — this is a catalog
 * snapshot, not a live feed, and the panel says so.
 */
export default function IntelligenceTeaser({
  highlights,
}: {
  highlights: IntelligenceHighlight[];
}) {
  return (
    <div className="glass card-sheen relative overflow-hidden rounded-3xl p-7 sm:p-10">
      <div
        aria-hidden="true"
        className="bg-topo pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-signal-500/10 blur-3xl"
      />
      <div className="relative grid items-start gap-8 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <RadarIcon className="h-4 w-4" />
            02 / featured intelligence
          </p>
          <h2 className="heading mt-2 text-3xl sm:text-4xl">
            Read the ecosystem,
            <br />
            not just the <span className="text-gradient">list</span>.
          </h2>
          <p className="mt-4 max-w-md text-mist-300">
            Intelligence turns the catalog into signals: which projects carry
            the most community weight, where the tooling concentrates, and
            how the territories compare.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/intelligence" className="btn-primary">
              Explore Intelligence
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link href="/compare" className="btn-ghost">
              Compare tools
            </Link>
          </div>
          <p className="provenance mt-6">
            {"// catalog snapshot — highlights computed from the indexed"}
            <br />
            {"// catalog, not a live data feed."}
          </p>
        </div>

        {highlights.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {highlights.map((h) => (
              <li key={h.label}>
                <Link
                  href={h.href}
                  className="group block h-full rounded-2xl border border-ink-700/80 bg-ink-950/60 p-5 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-signal-400/50 hover:shadow-lift"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist-500">
                    {h.label}
                  </p>
                  <p className="mt-2 truncate font-display text-xl font-bold tracking-tight transition group-hover:text-signal-300">
                    {h.value}
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-mist-400">
                    {h.detail}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <p>No catalog signals yet — the atlas is still being charted.</p>
            <Link
              href="/tools"
              className="font-mono text-sm text-phosphor-300 hover:underline"
            >
              Browse tools →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
