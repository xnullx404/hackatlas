import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { getCategories, getTools } from "@/lib/data";
import { buildToolGraph, EDGE_META } from "@/lib/tool-graph";

export const metadata: Metadata = {
  title: "Tool Graph — How Hacking Tools Connect",
  description:
    "An interactive map of the HackAtlas catalog: which open-source hacking tools feed each other in pipelines, which pair up in a workflow, and which are alternatives for the same job — from subfinder → httpx → nuclei to the Active Directory cluster.",
  openGraph: {
    title: "Tool Graph — How Hacking Tools Connect · HackAtlas",
    description:
      "Pipeline, complementary and similar-tool relationships across the HackAtlas catalog, mapped as an interactive graph.",
    url: "https://hackatlas.me/tool-graph",
  },
};

const ToolGraph = dynamic(() => import("@/components/ToolGraph"), {
  loading: () => (
    <div aria-label="Loading tool graph" className="space-y-4">
      <div className="skeleton h-28 rounded-2xl" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="skeleton aspect-[3/2] rounded-2xl" />
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    </div>
  ),
});

export default async function ToolGraphPage() {
  let graph: ReturnType<typeof buildToolGraph> | null = null;
  let loadError = false;
  try {
    const [tools, categories] = await Promise.all([getTools(), getCategories()]);
    graph = buildToolGraph(tools, categories);
  } catch {
    loadError = true;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">$ graph --tools --edges=all</p>
      <h1
        className="heading animate-rise mt-2 text-4xl sm:text-5xl"
        style={{ animationDelay: "60ms" }}
      >
        No tool works <span className="text-gradient">alone</span>
      </h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-mist-300">
        Real workflows chain tools together: subdomains get probed, live hosts
        get scanned, captured hashes get cracked. This map shows how the
        catalog connects — pipelines that feed each other, pairs used side by
        side, and alternatives competing for the same job.
      </p>

      {graph && graph.stats.tools > 0 && (
        <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [`${graph.stats.tools}`, "tools mapped"],
            [`${graph.stats.categories}`, "category hubs"],
            [`${graph.stats.curated}`, "curated relationships"],
            [`${graph.stats.byType.pipeline}`, "pipeline links"],
          ].map(([value, label]) => (
            <div key={label} className="glass rounded-2xl px-4 py-3">
              <dd className="font-display text-2xl font-bold text-phosphor-300">
                {value}
              </dd>
              <dt className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.18em] text-mist-500">
                {label}
              </dt>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-6">
        {loadError || !graph ? (
          <div className="glass rounded-2xl p-10 text-center" role="alert">
            <p className="font-display text-xl font-bold text-mist-100">
              The graph could not be built
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-mist-300">
              The catalog failed to load, so there is nothing honest to draw.
              The tools themselves are still browsable.
            </p>
            <Link href="/tools" className="btn-primary mt-5">
              Browse all tools →
            </Link>
          </div>
        ) : graph.stats.tools === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="font-display text-xl font-bold text-mist-100">
              No tools in the catalog yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-mist-300">
              Once tools are added, their pipelines and pairings will appear
              here automatically.
            </p>
            <Link href="/submit" className="btn-primary mt-5">
              Submit a tool →
            </Link>
          </div>
        ) : (
          <ToolGraph data={graph} />
        )}
      </div>

      {/* ---------- Methodology ---------- */}
      <section aria-labelledby="graph-methodology" className="mt-14">
        <p className="eyebrow">Methodology</p>
        <h2 id="graph-methodology" className="heading mt-2 text-3xl">
          How these relationships are derived
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-mist-300">
          Honestly: three of the four main edge types are editorial, written by
          hand against this catalog — not scraped from usage telemetry, because
          we don&apos;t collect any. The rest is derived from catalog fields.
          Absence of an edge means &ldquo;not curated yet&rdquo;, not
          &ldquo;these tools don&apos;t work together&rdquo;.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              [
                "pipeline",
                "Curated, directional. The output of one tool is the input of the next: subfinder enumerates subdomains, httpx probes them, nuclei scans what is live. Responder captures hashes, hashcat cracks them. Arrows show the flow.",
              ],
              [
                "similar",
                "Curated alternatives for roughly the same job — ffuf vs Gobuster, hashcat vs John the Ripper. If you know one, the other is the obvious comparison. Several have full head-to-head verdicts in Compare.",
              ],
              [
                "complementary",
                "Curated pairs that show up together in one workflow without a strict hand-off: nmap finds the service, Wireshark inspects its packets; BloodHound reveals the AD path, Impacket acts on it.",
              ],
              [
                "category",
                "Derived. Every tool links to its category hub, so shared-category peers are one hop apart through the hub. Hub colour matches the category filter chips, and clicking a hub filters the graph.",
              ],
              [
                "language",
                "Derived and deliberately weak. Tools written in the same language get a faint dotted link — useful if you want to read source or extend a tool, meaningless as a workflow signal. It is off by default; toggle it in the legend.",
              ],
            ] as const
          ).map(([type, body]) => (
            <article key={type} className="card-sheen glass rounded-2xl p-5">
              <h3
                className="font-mono text-xs uppercase tracking-[0.22em]"
                style={{ color: EDGE_META[type].color }}
              >
                {EDGE_META[type].label}
                {graph && (
                  <span className="ml-2 text-mist-500">
                    {graph.stats.byType[type]} edges
                  </span>
                )}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-mist-300">{body}</p>
            </article>
          ))}

          <article className="card-sheen glass rounded-2xl p-5">
            <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-mist-300">
              Layout &amp; size
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-mist-300">
              Categories sit on a ring with their tools clustered around them,
              then a short deterministic relaxation pass untangles overlaps —
              the same catalog always draws the same map. Node size scales
              with GitHub stars (log scale), so popularity reads at a glance
              without Sherlock swallowing the graph.
            </p>
          </article>
        </div>

        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-mist-500">
          New tools added to the catalog join their category hub and the
          language overlay automatically; curated pipeline / similar /
          complementary edges are added by hand when a pairing is well
          established. Think a relationship is missing or wrong?{" "}
          <Link href="/submit" className="text-phosphor-400 hover:text-phosphor-300">
            Submit it via the tool form
          </Link>{" "}
          and say which tools it connects.
        </p>
      </section>
    </div>
  );
}
