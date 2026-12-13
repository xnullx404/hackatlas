"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  EDGE_META,
  type EdgeType,
  type GraphEdge,
  type GraphNode,
  type ToolGraphData,
} from "@/lib/tool-graph";
import { formatStars } from "@/lib/types";

/**
 * Interactive tool-relationship graph (hand-rolled SVG, no graph library).
 * Layout is precomputed server-side in lib/tool-graph.ts; this island owns
 * selection, filtering, search, pan/zoom and the mobile list alternative.
 */

const EDGE_TYPES: EdgeType[] = [
  "pipeline",
  "similar",
  "complementary",
  "category",
  "language",
];

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: "border-phosphor-500/40 bg-phosphor-500/10 text-phosphor-300",
  Intermediate: "border-amber2-500/40 bg-amber2-500/10 text-amber2-400",
  Advanced: "border-red-500/40 bg-red-500/10 text-red-300",
};

interface View {
  x: number;
  y: number;
  k: number;
}
const HOME_VIEW: View = { x: 0, y: 0, k: 1 };
const clampK = (k: number) => Math.min(2.6, Math.max(0.45, k));

export default function ToolGraph({ data }: { data: ToolGraphData }) {
  const { nodes, edges, categories, width: W, height: H } = data;
  const tools = useMemo(() => nodes.filter((n) => n.kind === "tool"), [nodes]);
  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>(HOME_VIEW);
  /** null = responsive default (list below lg, graph at lg+). */
  const [mode, setMode] = useState<"graph" | "list" | null>(null);
  const [visibleTypes, setVisibleTypes] = useState<Record<EdgeType, boolean>>({
    pipeline: true,
    similar: true,
    complementary: true,
    category: true,
    language: false,
  });
  const [tooltip, setTooltip] = useState<{ x: number; y: number; id: string } | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ px: number; py: number; moved: boolean } | null>(null);
  const movedRef = useRef(false);

  const q = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!q) return null;
    return new Set(
      tools
        .filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.tagline.toLowerCase().includes(q) ||
            t.categoryName.toLowerCase().includes(q) ||
            t.language.toLowerCase().includes(q),
        )
        .map((t) => t.id),
    );
  }, [q, tools]);

  const activeId = hoverId ?? focusId ?? selectedId;
  const neighbourIds = useMemo(() => {
    if (!activeId) return null;
    const set = new Set<string>([activeId]);
    for (const e of edges) {
      if (!visibleTypes[e.type]) continue;
      if (e.source === activeId) set.add(e.target);
      if (e.target === activeId) set.add(e.source);
    }
    // Category peers of an active tool count as neighbours via the hub.
    const active = nodeById.get(activeId);
    if (active?.kind === "tool") {
      for (const t of tools) if (t.category === active.category) set.add(t.id);
    }
    return set;
  }, [activeId, edges, visibleTypes, nodeById, tools]);

  const selected = selectedId ? nodeById.get(selectedId) ?? null : null;

  useEffect(() => {
    if (!selectedId || typeof window === "undefined") return;
    if (window.innerWidth < 1280) {
      asideRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }, [selectedId]);

  const centreOn = (node: GraphNode) => {
    setView((v) => {
      const k = clampK(Math.max(v.k, 1.15));
      return { k, x: W / 2 - node.x * k, y: H / 2 - node.y * k };
    });
  };

  const selectNode = (node: GraphNode, centre = false) => {
    if (node.kind === "category") {
      setCategoryFilter((cur) => (cur === node.slug ? null : node.slug));
      setSelectedId(null);
      return;
    }
    setSelectedId(node.id);
    if (centre) centreOn(node);
  };

  const resetAll = () => {
    setSelectedId(null);
    setHoverId(null);
    setCategoryFilter(null);
    setQuery("");
    setView(HOME_VIEW);
    setVisibleTypes({
      pipeline: true,
      similar: true,
      complementary: true,
      category: true,
      language: false,
    });
  };

  const zoomBy = (factor: number) => {
    setView((v) => {
      const k = clampK(v.k * factor);
      const ratio = k / v.k;
      return { k, x: W / 2 - (W / 2 - v.x) * ratio, y: H / 2 - (H / 2 - v.y) * ratio };
    });
  };

  // Wheel zoom needs a non-passive listener so the page doesn't scroll.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const rect = svg.getBoundingClientRect();
      const mx = ((ev.clientX - rect.left) / rect.width) * W;
      const my = ((ev.clientY - rect.top) / rect.height) * H;
      setView((v) => {
        const k = clampK(v.k * (ev.deltaY < 0 ? 1.12 : 1 / 1.12));
        const ratio = k / v.k;
        return { k, x: mx - (mx - v.x) * ratio, y: my - (my - v.y) * ratio };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [W, H, mode]);

  const onPointerDown = (ev: React.PointerEvent) => {
    dragRef.current = { px: ev.clientX, py: ev.clientY, moved: false };
    movedRef.current = false;
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scale = W / rect.width;
    const dx = (ev.clientX - drag.px) * scale;
    const dy = (ev.clientY - drag.py) * scale;
    if (Math.abs(ev.clientX - drag.px) + Math.abs(ev.clientY - drag.py) > 4) {
      drag.moved = true;
      movedRef.current = true;
    }
    if (drag.moved) {
      drag.px = ev.clientX;
      drag.py = ev.clientY;
      setView((v) => ({
        ...v,
        x: Math.max(-W, Math.min(W, v.x + dx)),
        y: Math.max(-H, Math.min(H, v.y + dy)),
      }));
    }
  };
  const endDrag = () => {
    dragRef.current = null;
  };

  const nodeOpacity = (n: GraphNode): number => {
    let o = 1;
    if (categoryFilter && n.category !== categoryFilter) o = Math.min(o, 0.1);
    if (matches) {
      const hit =
        matches.has(n.id) ||
        (n.kind === "category" && tools.some((t) => matches.has(t.id) && t.category === n.slug));
      if (!hit) o = Math.min(o, 0.12);
    }
    if (neighbourIds && !neighbourIds.has(n.id)) o = Math.min(o, 0.14);
    return o;
  };

  const edgeOpacity = (e: GraphEdge): number => {
    const a = nodeById.get(e.source);
    const b = nodeById.get(e.target);
    if (!a || !b) return 0;
    let o = e.type === "category" ? 0.35 : e.type === "language" ? 0.16 : 0.75;
    if (categoryFilter && a.category !== categoryFilter && b.category !== categoryFilter)
      o = Math.min(o, 0.05);
    if (matches && !matches.has(e.source) && !matches.has(e.target)) o = Math.min(o, 0.05);
    if (activeId) {
      const incident = e.source === activeId || e.target === activeId;
      o = incident ? 1 : Math.min(o, 0.06);
    }
    return o;
  };

  const searchResults = useMemo(() => {
    if (!matches) return [];
    return tools.filter((t) => matches.has(t.id)).slice(0, 6);
  }, [matches, tools]);

  const graphVisibleClass =
    mode === "graph" ? "block" : mode === "list" ? "hidden" : "hidden lg:block";
  const listVisibleClass =
    mode === "list" ? "block" : mode === "graph" ? "hidden" : "block lg:hidden";

  return (
    <div>
      <style>{`
        .tg-pipeline { stroke-dasharray: 7 6; animation: tg-dash 1.4s linear infinite; }
        .tg-similar { stroke-dasharray: 2 5; stroke-linecap: round; }
        .tg-complementary { stroke-dasharray: 10 5 2 5; }
        .tg-language { stroke-dasharray: 1 6; stroke-linecap: round; }
        @keyframes tg-dash { to { stroke-dashoffset: -13; } }
        .tg-node { cursor: pointer; }
        .tg-node:focus { outline: none; }
        .tg-label { paint-order: stroke; stroke: #030608; stroke-width: 3.5px; stroke-linejoin: round; }
        @media (prefers-reduced-motion: reduce) {
          .tg-pipeline { animation: none; }
        }
      `}</style>

      {/* ---------- Controls ---------- */}
      <div className="glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <label htmlFor="tool-graph-search" className="sr-only">
              Search tools in the graph
            </label>
            <input
              id="tool-graph-search"
              className="input"
              type="search"
              placeholder="Search a tool — try “nuclei”, “hashcat”, “Go”…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              onBlur={(e) => {
                if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node))
                  setDropdownOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults[0]) {
                  selectNode(searchResults[0], true);
                  if (mode === "list") setMode("graph");
                }
                if (e.key === "Escape") setQuery("");
              }}
            />
            {q && dropdownOpen && (
              <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-ink-600 bg-ink-900 shadow-card">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-mist-500">
                    No tools match “{query}”. Try a name, category or language.
                  </p>
                ) : (
                  searchResults.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-ink-800 focus-visible:bg-ink-800"
                      onClick={() => {
                        selectNode(t, true);
                        setMode("graph");
                        setDropdownOpen(false);
                      }}
                    >
                      <span>
                        <span className="font-medium text-mist-100">{t.name}</span>{" "}
                        <span className="text-mist-500">· {t.categoryName}</span>
                      </span>
                      <span className="font-mono text-xs text-mist-500">
                        ★ {formatStars(t.stars)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div
            className="flex overflow-hidden rounded-xl border border-ink-600"
            role="group"
            aria-label="View mode"
          >
            {(["graph", "list"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`px-4 py-2.5 font-mono text-xs uppercase tracking-wider transition ${
                  mode === m
                    ? "bg-phosphor-500/15 text-phosphor-300"
                    : "bg-ink-850/70 text-mist-300 hover:text-phosphor-300"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button type="button" onClick={resetAll} className="btn-ghost px-4 py-2.5 text-xs">
            Reset view
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            aria-pressed={categoryFilter === null}
            onClick={() => setCategoryFilter(null)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
              categoryFilter === null
                ? "border-phosphor-500/70 bg-phosphor-500/15 text-phosphor-300"
                : "border-ink-600 text-mist-300 hover:border-phosphor-500/50 hover:text-phosphor-300"
            }`}
          >
            All categories
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={categoryFilter === c.slug}
              onClick={() =>
                setCategoryFilter((cur) => (cur === c.slug ? null : c.slug))
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
                categoryFilter === c.slug
                  ? "bg-ink-800 text-mist-100"
                  : "border-ink-600 text-mist-300 hover:text-mist-100"
              }`}
              style={
                categoryFilter === c.slug ? { borderColor: c.color } : undefined
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: c.color }}
                aria-hidden
              />
              {c.name} <span className="text-mist-500">({c.count})</span>
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {matches
          ? `${matches.size} tool${matches.size === 1 ? "" : "s"} match your search.`
          : selected
            ? `${selected.name} selected. ${selected.tagline}`
            : "Tool graph loaded."}
      </p>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* ---------- Graph ---------- */}
        <div className={graphVisibleClass}>
          <div
            ref={wrapRef}
            className="glass relative overflow-hidden rounded-2xl bg-grid-fine"
          >
            <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
              <span className="mr-1 rounded-md bg-ink-900/80 px-2 py-1 font-mono text-[11px] text-mist-500">
                {Math.round(view.k * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => zoomBy(1.25)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-600 bg-ink-900/85 font-mono text-mist-100 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
              >
                +
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => zoomBy(1 / 1.25)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-600 bg-ink-900/85 font-mono text-mist-100 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
              >
                −
              </button>
              <button
                type="button"
                aria-label="Reset zoom and pan"
                onClick={() => setView(HOME_VIEW)}
                className="flex h-8 items-center justify-center rounded-lg border border-ink-600 bg-ink-900/85 px-2.5 font-mono text-[11px] text-mist-100 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
              >
                1:1
              </button>
            </div>
            <p className="pointer-events-none absolute bottom-3 left-3 z-10 hidden rounded-md bg-ink-900/80 px-2 py-1 font-mono text-[11px] text-mist-500 sm:block">
              drag to pan · scroll to zoom · click a node
            </p>

            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              className="block h-auto w-full select-none"
              style={{ touchAction: "pan-y", cursor: "grab" }}
              role="group"
              aria-label="Graph of HackAtlas tools and how they relate. Tab through nodes, press Enter to select one. A list view with the same information is available from the view toggle."
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerLeave={() => {
                endDrag();
                setHoverId(null);
                setTooltip(null);
              }}
              onClick={() => {
                if (!movedRef.current) setSelectedId(null);
              }}
            >
              <defs>
                <marker
                  id="tg-arrow"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L10,5 L0,10 z" fill="#3dff8f" />
                </marker>
                <radialGradient id="tg-hub-glow">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>

              <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
                {edges
                  .filter((e) => visibleTypes[e.type])
                  .map((e) => {
                    const a = nodeById.get(e.source)!;
                    const b = nodeById.get(e.target)!;
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const d = Math.max(Math.hypot(dx, dy), 1);
                    const trimB = b.r + (e.directed ? 7 : 2);
                    const incident =
                      activeId !== null &&
                      (e.source === activeId || e.target === activeId);
                    return (
                      <g key={e.id} opacity={edgeOpacity(e)}>
                        <line
                          x1={a.x + (dx / d) * (a.r + 2)}
                          y1={a.y + (dy / d) * (a.r + 2)}
                          x2={b.x - (dx / d) * trimB}
                          y2={b.y - (dy / d) * trimB}
                          stroke={EDGE_META[e.type].color}
                          strokeWidth={incident ? 2.4 : e.type === "category" ? 1 : 1.6}
                          className={
                            e.type === "pipeline"
                              ? "tg-pipeline"
                              : e.type === "similar"
                                ? "tg-similar"
                                : e.type === "complementary"
                                  ? "tg-complementary"
                                  : e.type === "language"
                                    ? "tg-language"
                                    : undefined
                          }
                          markerEnd={e.directed ? "url(#tg-arrow)" : undefined}
                        />
                        {incident && e.type !== "category" && (
                          <text
                            x={(a.x + b.x) / 2}
                            y={(a.y + b.y) / 2 - 6}
                            textAnchor="middle"
                            fontSize="10.5"
                            fill={EDGE_META[e.type].color}
                            className="tg-label font-mono"
                          >
                            {EDGE_META[e.type].label}
                          </text>
                        )}
                      </g>
                    );
                  })}

                {nodes.map((n) => {
                  const isActive = activeId === n.id;
                  const isSelected = selectedId === n.id;
                  const isMatch = matches?.has(n.id) ?? false;
                  return (
                    <g
                      key={n.id}
                      className="tg-node"
                      opacity={nodeOpacity(n)}
                      tabIndex={0}
                      role="button"
                      aria-label={
                        n.kind === "category"
                          ? `${n.name} category hub, ${n.degree} tools. Activate to filter by this category.`
                          : `${n.name}, ${n.categoryName}, ${n.difficulty}, ${formatStars(n.stars)} stars, ${n.degree} curated connections. Activate for details.`
                      }
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (!movedRef.current) selectNode(n);
                      }}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                          ev.preventDefault();
                          selectNode(n, n.kind === "tool");
                        }
                      }}
                      onFocus={() => setFocusId(n.id)}
                      onBlur={() => setFocusId(null)}
                      onMouseEnter={(ev) => {
                        setHoverId(n.id);
                        const rect = wrapRef.current?.getBoundingClientRect();
                        if (rect)
                          setTooltip({
                            x: ev.clientX - rect.left,
                            y: ev.clientY - rect.top,
                            id: n.id,
                          });
                      }}
                      onMouseMove={(ev) => {
                        const rect = wrapRef.current?.getBoundingClientRect();
                        if (rect)
                          setTooltip({
                            x: ev.clientX - rect.left,
                            y: ev.clientY - rect.top,
                            id: n.id,
                          });
                      }}
                      onMouseLeave={() => {
                        setHoverId(null);
                        setTooltip(null);
                      }}
                    >
                      <title>{`${n.name} — ${n.tagline}`}</title>
                      {n.kind === "category" && (
                        <circle cx={n.x} cy={n.y} r={n.r + 16} fill="url(#tg-hub-glow)" />
                      )}
                      {(isSelected || isMatch || focusId === n.id) && (
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={n.r + 6}
                          fill="none"
                          stroke={isSelected ? "#3dff8f" : n.color}
                          strokeWidth="2"
                          strokeDasharray={focusId === n.id && !isSelected ? "4 3" : undefined}
                        />
                      )}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.r}
                        fill={n.kind === "category" ? "#0e1a24" : "#0a1219"}
                        stroke={n.color}
                        strokeWidth={isActive ? 3 : n.kind === "category" ? 2.4 : 1.8}
                      />
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.kind === "category" ? 3 : Math.max(3, n.r * 0.34)}
                        fill={n.color}
                        opacity={n.kind === "category" ? 0 : 0.9}
                      />
                      {n.kind === "category" && (
                        <text
                          x={n.x}
                          y={n.y + 6}
                          textAnchor="middle"
                          fontSize="17"
                          fill={n.color}
                          aria-hidden
                        >
                          {n.icon}
                        </text>
                      )}
                      <text
                        x={n.x}
                        y={n.y + n.r + 15}
                        textAnchor="middle"
                        fontSize={n.kind === "category" ? 12.5 : 11.5}
                        fontWeight={n.kind === "category" || isActive ? 700 : 500}
                        fill={isActive ? "#eaf6ef" : n.kind === "category" ? n.color : "#bcd2c7"}
                        className="tg-label"
                        style={{ fontFamily: "var(--font-grotesk), sans-serif" }}
                      >
                        {n.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {tooltip &&
              (() => {
                const n = nodeById.get(tooltip.id);
                if (!n) return null;
                return (
                  <div
                    className="pointer-events-none absolute z-10 max-w-[260px] rounded-xl border border-ink-600 bg-ink-900/95 px-3 py-2 shadow-card"
                    style={{
                      left: Math.min(tooltip.x + 14, (wrapRef.current?.clientWidth ?? 300) - 270),
                      top: tooltip.y + 14,
                    }}
                    aria-hidden
                  >
                    <p className="font-display text-sm font-bold text-mist-100">{n.name}</p>
                    <p className="mt-0.5 text-xs text-mist-300">{n.tagline}</p>
                    {n.kind === "tool" && (
                      <p className="mt-1 font-mono text-[11px] text-mist-500">
                        {n.categoryName} · ★ {formatStars(n.stars)} · {n.degree} links
                      </p>
                    )}
                  </div>
                );
              })()}
          </div>
        </div>

        {/* ---------- List alternative ---------- */}
        <div className={listVisibleClass}>
          <ConnectedList
            data={data}
            categoryFilter={categoryFilter}
            matches={matches}
            selectedId={selectedId}
            onSelect={(n) => selectNode(n)}
            onClear={() => {
              setQuery("");
              setCategoryFilter(null);
            }}
          />
        </div>

        {/* ---------- Detail + legend ---------- */}
        <aside
          ref={asideRef}
          className={`flex scroll-mt-24 flex-col gap-4 ${
            selected ? "order-first xl:order-none" : ""
          }`}
        >
          <DetailPanel
            node={selected}
            data={data}
            onSelect={(n) => selectNode(n, true)}
            onClear={() => setSelectedId(null)}
          />

          <div className="glass rounded-2xl p-5">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-mist-500">
              Edge types — tap to show / hide
            </h2>
            <ul className="mt-3 space-y-1.5">
              {EDGE_TYPES.map((type) => (
                <li key={type}>
                  <button
                    type="button"
                    aria-pressed={visibleTypes[type]}
                    onClick={() =>
                      setVisibleTypes((cur) => ({ ...cur, [type]: !cur[type] }))
                    }
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-ink-800 ${
                      visibleTypes[type] ? "" : "opacity-40"
                    }`}
                  >
                    <svg width="34" height="8" aria-hidden className="shrink-0">
                      <line
                        x1="1"
                        y1="4"
                        x2="33"
                        y2="4"
                        stroke={EDGE_META[type].color}
                        strokeWidth="2"
                        className={
                          type === "pipeline"
                            ? "tg-pipeline"
                            : type === "similar"
                              ? "tg-similar"
                              : type === "complementary"
                                ? "tg-complementary"
                                : type === "language"
                                  ? "tg-language"
                                  : undefined
                        }
                      />
                    </svg>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-mist-100">
                        {EDGE_META[type].label}
                        <span className="ml-2 font-mono text-[11px] text-mist-500">
                          {data.stats.byType[type]}
                        </span>
                      </span>
                      <span className="block text-xs text-mist-500">
                        {EDGE_META[type].description}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-mist-500">
              Node size scales with GitHub stars. Hub nodes are categories —
              click one to filter. The shared-language overlay is off by
              default because it is the weakest signal here.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ================= Detail panel ================= */

function DetailPanel({
  node,
  data,
  onSelect,
  onClear,
}: {
  node: GraphNode | null;
  data: ToolGraphData;
  onSelect: (n: GraphNode) => void;
  onClear: () => void;
}) {
  const nodeById = useMemo(
    () => new Map(data.nodes.map((n) => [n.id, n])),
    [data.nodes],
  );

  if (!node) {
    const top = [...data.nodes]
      .filter((n) => n.kind === "tool")
      .sort((a, b) => b.degree - a.degree || b.stars - a.stars)
      .slice(0, 6);
    return (
      <div className="glass rounded-2xl p-5">
        <p className="eyebrow">Inspect a node</p>
        <h2 className="heading mt-2 text-xl">Start with a hub tool</h2>
        <p className="mt-2 text-sm leading-relaxed text-mist-300">
          Click any node — or pick one of the most-connected tools below — to
          see what it feeds, what it pairs with, and what could replace it.
        </p>
        <ul className="mt-4 space-y-1.5">
          {top.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onSelect(t)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-ink-700/70 bg-ink-900/50 px-3 py-2 text-left transition hover:border-phosphor-500/50"
              >
                <span className="flex items-center gap-2 text-sm font-medium text-mist-100">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: t.color }}
                    aria-hidden
                  />
                  {t.name}
                </span>
                <span className="font-mono text-[11px] text-mist-500">
                  {t.degree} links · ★ {formatStars(t.stars)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const curated = data.edges.filter(
    (e) =>
      (e.source === node.id || e.target === node.id) &&
      e.type !== "category" &&
      e.type !== "language",
  );
  const peers = data.nodes.filter(
    (n) => n.kind === "tool" && n.category === node.category && n.id !== node.id,
  );
  const languagePeers = data.edges
    .filter(
      (e) => e.type === "language" && (e.source === node.id || e.target === node.id),
    )
    .map((e) => nodeById.get(e.source === node.id ? e.target : e.source)!)
    .filter(Boolean);

  const groups: { type: EdgeType; items: { edge: GraphEdge; other: GraphNode }[] }[] =
    (["pipeline", "similar", "complementary"] as EdgeType[])
      .map((type) => ({
        type,
        items: curated
          .filter((e) => e.type === type)
          .map((edge) => ({
            edge,
            other: nodeById.get(edge.source === node.id ? edge.target : edge.source)!,
          }))
          .filter((i) => i.other),
      }))
      .filter((g) => g.items.length > 0);

  return (
    <div className="glass rounded-2xl p-5" aria-label={`Details for ${node.name}`}>
      <div className="flex items-start justify-between gap-3">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px]"
          style={{ borderColor: `${node.color}66`, color: node.color }}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: node.color }} aria-hidden />
          {node.categoryName}
        </span>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-ink-600 text-mist-300 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
        >
          ×
        </button>
      </div>

      <h2 className="heading mt-3 text-2xl">{node.name}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-mist-300">{node.tagline}</p>

      <dl className="mt-4 grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="rounded-lg bg-ink-900/60 px-3 py-2">
          <dt className="text-mist-500">Stars</dt>
          <dd className="mt-0.5 text-sm text-mist-100">★ {formatStars(node.stars)}</dd>
        </div>
        <div className="rounded-lg bg-ink-900/60 px-3 py-2">
          <dt className="text-mist-500">Language</dt>
          <dd className="mt-0.5 text-sm text-mist-100">{node.language || "—"}</dd>
        </div>
        <div className="rounded-lg bg-ink-900/60 px-3 py-2">
          <dt className="text-mist-500">Platforms</dt>
          <dd className="mt-0.5 text-sm text-mist-100">
            {node.platforms.join(", ") || "—"}
          </dd>
        </div>
        <div className="rounded-lg bg-ink-900/60 px-3 py-2">
          <dt className="text-mist-500">Difficulty</dt>
          <dd className="mt-1">
            {node.difficulty && (
              <span
                className={`inline-block rounded-full border px-2 py-0.5 text-[11px] ${DIFFICULTY_STYLES[node.difficulty]}`}
              >
                {node.difficulty}
              </span>
            )}
          </dd>
        </div>
      </dl>

      <Link href={`/tools/${node.slug}`} className="btn-primary mt-4 w-full">
        Open {node.name} →
      </Link>

      {groups.length === 0 && (
        <p className="mt-4 text-sm text-mist-500">
          No curated relationships for this tool yet — category peers are below.
        </p>
      )}
      {groups.map((g) => (
        <div key={g.type} className="mt-5">
          <h3
            className="font-mono text-[11px] uppercase tracking-[0.22em]"
            style={{ color: EDGE_META[g.type].color }}
          >
            {EDGE_META[g.type].label}
          </h3>
          <ul className="mt-2 space-y-1.5">
            {g.items.map(({ edge, other }) => (
              <li key={edge.id}>
                <button
                  type="button"
                  onClick={() => onSelect(other)}
                  className="w-full rounded-lg border border-ink-700/70 bg-ink-900/50 px-3 py-2 text-left transition hover:border-phosphor-500/50"
                  aria-label={`Select ${other.name}: ${edge.label}`}
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-mist-100">
                    {edge.directed && (
                      <span className="font-mono text-xs text-phosphor-400" aria-hidden>
                        {edge.source === node.id ? "→" : "←"}
                      </span>
                    )}
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: other.color }}
                      aria-hidden
                    />
                    {other.name}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-mist-500">
                    {edge.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {peers.length > 0 && (
        <div className="mt-5">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-mist-500">
            Same category
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {peers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p)}
                className="rounded-full border border-ink-600 px-2.5 py-1 text-xs text-mist-300 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {languagePeers.length > 0 && (
        <div className="mt-5">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-mist-500">
            Also written in {node.language}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {languagePeers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p)}
                className="rounded-full border border-dashed border-ink-600 px-2.5 py-1 text-xs text-mist-500 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Connected list (mobile / toggle) ================= */

function ConnectedList({
  data,
  categoryFilter,
  matches,
  selectedId,
  onSelect,
  onClear,
}: {
  data: ToolGraphData;
  categoryFilter: string | null;
  matches: Set<string> | null;
  selectedId: string | null;
  onSelect: (n: GraphNode) => void;
  onClear: () => void;
}) {
  const nodeById = useMemo(
    () => new Map(data.nodes.map((n) => [n.id, n])),
    [data.nodes],
  );
  const curatedByTool = useMemo(() => {
    const map = new Map<string, { edge: GraphEdge; other: GraphNode }[]>();
    for (const e of data.edges) {
      if (e.type === "category" || e.type === "language") continue;
      const a = nodeById.get(e.source);
      const b = nodeById.get(e.target);
      if (!a || !b) continue;
      map.set(e.source, [...(map.get(e.source) ?? []), { edge: e, other: b }]);
      map.set(e.target, [...(map.get(e.target) ?? []), { edge: e, other: a }]);
    }
    return map;
  }, [data.edges, nodeById]);

  const visibleCats = data.categories.filter(
    (c) => !categoryFilter || c.slug === categoryFilter,
  );
  let shown = 0;

  return (
    <div className="space-y-4">
      {visibleCats.map((cat) => {
        const members = data.nodes.filter(
          (n) =>
            n.kind === "tool" &&
            n.category === cat.slug &&
            (!matches || matches.has(n.id)),
        );
        if (members.length === 0) return null;
        shown += members.length;
        return (
          <section key={cat.slug} className="glass rounded-2xl p-4" aria-label={cat.name}>
            <h2
              className="flex items-center gap-2 font-display text-lg font-bold"
              style={{ color: cat.color }}
            >
              <span aria-hidden>{cat.icon}</span> {cat.name}
              <span className="font-mono text-xs font-normal text-mist-500">
                {members.length} tool{members.length === 1 ? "" : "s"}
              </span>
            </h2>
            <ul className="mt-3 divide-y divide-ink-700/60">
              {members.map((t) => {
                const links = curatedByTool.get(t.id) ?? [];
                return (
                  <li key={t.id} className="py-3 first:pt-1 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelect(t)}
                        aria-pressed={selectedId === t.id}
                        className={`text-left font-medium transition hover:text-phosphor-300 ${
                          selectedId === t.id ? "text-phosphor-300" : "text-mist-100"
                        }`}
                      >
                        {t.name}
                        <span className="mt-0.5 block text-sm font-normal leading-relaxed text-mist-500">
                          {t.tagline}
                        </span>
                      </button>
                      <span className="shrink-0 text-right font-mono text-[11px] text-mist-500">
                        ★ {formatStars(t.stars)}
                        {t.difficulty && <span className="block">{t.difficulty}</span>}
                      </span>
                    </div>
                    {links.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {links.map(({ edge, other }) => (
                          <button
                            key={edge.id}
                            type="button"
                            onClick={() => onSelect(other)}
                            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition hover:bg-ink-800"
                            style={{
                              borderColor: `${EDGE_META[edge.type].color}55`,
                              color: EDGE_META[edge.type].color,
                            }}
                            aria-label={`${t.name} to ${other.name}: ${edge.label}`}
                          >
                            {edge.directed ? (edge.source === t.id ? "→" : "←") : "·"}{" "}
                            {other.name}
                            <span className="text-mist-500">
                              {EDGE_META[edge.type].label.toLowerCase()}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    <Link
                      href={`/tools/${t.slug}`}
                      className="mt-1.5 inline-block font-mono text-[11px] text-phosphor-400 hover:text-phosphor-300"
                    >
                      Open tool →
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {shown === 0 && (
        <div className="glass rounded-2xl p-8 text-center">
          <p className="font-display text-lg font-bold text-mist-100">
            Nothing matches that combination
          </p>
          <p className="mt-1 text-sm text-mist-500">
            Try a different search term, or clear the category filter.
          </p>
          <button type="button" onClick={onClear} className="btn-ghost mt-4 px-4 py-2 text-xs">
            Clear search &amp; filter
          </button>
        </div>
      )}
    </div>
  );
}
