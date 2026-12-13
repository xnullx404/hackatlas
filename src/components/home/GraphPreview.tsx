import Link from "next/link";
import { ArrowRightIcon, NetworkIcon } from "@/components/icons";

export interface GraphPreviewNode {
  /** Tool name (real catalog entry). */
  name: string;
  /** Category name the tool anchors in this preview. */
  category: string;
}

/**
 * Lightweight SVG teaser for /tool-graph: the most-starred tool of each
 * category arranged around the atlas core. Decorative preview only — the
 * interactive graph lives at /tool-graph.
 */
export default function GraphPreview({ nodes }: { nodes: GraphPreviewNode[] }) {
  const shown = nodes.slice(0, 9);
  const cx = 320;
  const cy = 210;
  const radius = 150;

  const positioned = shown.map((node, i) => {
    const angle = (i / Math.max(shown.length, 1)) * Math.PI * 2 - Math.PI / 2;
    // Alternate ring distance so labels don't collide.
    const r = radius + (i % 2 === 0 ? 18 : -34);
    return {
      ...node,
      x: cx + Math.cos(angle) * r * 1.55,
      y: cy + Math.sin(angle) * r * 0.92,
    };
  });

  return (
    <div className="panel card-sheen relative overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-topo-2 pointer-events-none absolute inset-0 opacity-50"
      />
      <div className="relative grid items-center gap-6 p-7 sm:p-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <NetworkIcon className="h-4 w-4" />
            05 / tool graph
          </p>
          <h2 className="heading mt-2 text-3xl sm:text-4xl">
            Every tool is a node.
            <br />
            See the <span className="text-gradient">connections</span>.
          </h2>
          <p className="mt-4 max-w-md text-mist-300">
            Tools chain together — recon feeds scanning, scanning feeds
            exploitation, wordlists feed everything. The Tool Graph maps how
            the catalog connects across categories, languages, and workflows.
          </p>
          <Link href="/tool-graph" className="btn-primary mt-6">
            Open the Tool Graph
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <p className="provenance mt-6">
            {"// preview: most-starred tool per category."}
          </p>
        </div>

        <div className="relative">
          {positioned.length > 0 ? (
            <svg
              viewBox="0 0 640 420"
              role="img"
              aria-label={`Preview graph with ${positioned.length} category anchor tools connected to the HackAtlas core`}
              className="h-auto w-full"
            >
              {/* orbit rings */}
              <ellipse
                cx={cx}
                cy={cy}
                rx={262}
                ry={158}
                fill="none"
                stroke="rgba(77,216,240,0.14)"
                strokeDasharray="3 6"
              />
              <ellipse
                cx={cx}
                cy={cy}
                rx={182}
                ry={108}
                fill="none"
                stroke="rgba(61,255,143,0.14)"
                strokeDasharray="3 6"
              />
              {/* spokes */}
              {positioned.map((node) => (
                <line
                  key={`line-${node.name}`}
                  x1={cx}
                  y1={cy}
                  x2={node.x}
                  y2={node.y}
                  stroke="rgba(132,160,148,0.35)"
                  strokeWidth={1}
                  strokeDasharray="4 5"
                  className="animate-dash"
                />
              ))}
              {/* neighbour links */}
              {positioned.map((node, i) => {
                const next = positioned[(i + 1) % positioned.length];
                return (
                  <line
                    key={`link-${node.name}`}
                    x1={node.x}
                    y1={node.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="rgba(77,216,240,0.16)"
                    strokeWidth={1}
                  />
                );
              })}
              {/* core */}
              <circle
                cx={cx}
                cy={cy}
                r={34}
                fill="#0a1219"
                stroke="rgba(61,255,143,0.65)"
                strokeWidth={1.5}
              />
              <circle cx={cx} cy={cy} r={4} fill="#3dff8f" />
              <text
                x={cx}
                y={cy + 52}
                textAnchor="middle"
                className="fill-mist-300 font-mono text-[11px] uppercase tracking-[0.18em]"
              >
                hackatlas
              </text>
              {/* nodes */}
              {positioned.map((node, i) => (
                <g key={node.name}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={i % 2 === 0 ? 9 : 7}
                    fill="#0e1a24"
                    stroke={i % 2 === 0 ? "#3dff8f" : "#4dd8f0"}
                    strokeWidth={1.5}
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={2.5}
                    fill={i % 2 === 0 ? "#3dff8f" : "#4dd8f0"}
                  />
                  <text
                    x={node.x}
                    y={node.y - 16}
                    textAnchor={
                      node.x < 110 ? "start" : node.x > 530 ? "end" : "middle"
                    }
                    className="fill-mist-100 font-display text-[13px] font-semibold"
                  >
                    {node.name.length > 18
                      ? `${node.name.slice(0, 17)}…`
                      : node.name}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 24}
                    textAnchor="middle"
                    className="fill-mist-500 font-mono text-[9px] uppercase tracking-[0.14em]"
                  >
                    {node.category}
                  </text>
                </g>
              ))}
            </svg>
          ) : (
            <div className="empty-state">
              <p>The graph lights up once tools are indexed.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
