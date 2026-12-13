import type { Category, Tool } from "./types";

/**
 * Tool Graph data builder.
 *
 * Turns the flat catalog into nodes + typed edges:
 *  - category      tool -> its category hub node (shared category)
 *  - pipeline      curated, directional: output of one feeds the next
 *  - similar       curated alternatives that solve roughly the same job
 *  - complementary curated pairs commonly used together in one workflow
 *  - language      derived, weak: same implementation language (overlay,
 *                  hidden by default in the UI; pairs already joined by a
 *                  curated edge are not duplicated)
 *
 * Curated relationships are editorial, authored against the seed catalog
 * slugs below. Any pair whose slugs are absent from the live catalog is
 * silently dropped, so admin-added/removed tools never break the graph.
 *
 * Layout is deterministic and precomputed here (server-side): category hubs
 * sit on an ellipse, tools start on a ring around their hub, then a fixed
 * number of relaxation iterations (pairwise repulsion + anchor spring +
 * weak curated-edge springs) settle overlaps. Same input -> same picture,
 * no client physics, no hydration mismatch.
 */

export type EdgeType =
  | "category"
  | "pipeline"
  | "similar"
  | "complementary"
  | "language";

export interface GraphNode {
  id: string;
  kind: "tool" | "category";
  /** tool slug, or category slug for hubs */
  slug: string;
  name: string;
  tagline: string;
  category: string;
  categoryName: string;
  difficulty: Tool["difficulty"] | null;
  stars: number;
  language: string;
  platforms: string[];
  featured: boolean;
  icon: string;
  color: string;
  /** curated-edge degree (excludes category + language edges) */
  degree: number;
  x: number;
  y: number;
  r: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label: string;
  directed: boolean;
}

export interface GraphCategory {
  slug: string;
  name: string;
  icon: string;
  color: string;
  count: number;
}

export interface ToolGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  categories: GraphCategory[];
  stats: {
    tools: number;
    categories: number;
    curated: number;
    categoryEdges: number;
    languageEdges: number;
    byType: Record<EdgeType, number>;
  };
  width: number;
  height: number;
}

/** Category colours: phosphor/signal/amber from the site palette first,
 *  then muted hues that stay legible on near-black. */
export const CATEGORY_COLORS: Record<string, string> = {
  "recon-osint": "#3dff8f",
  "web-testing": "#4dd8f0",
  network: "#8be9fd",
  "password-auditing": "#ffc857",
  wireless: "#c792ea",
  forensics: "#7dd3a8",
  "exploitation-frameworks": "#ff7a7a",
  defensive: "#5eead4",
  resources: "#f5a623",
};

const FALLBACK_COLORS = [
  "#3dff8f",
  "#4dd8f0",
  "#ffc857",
  "#c792ea",
  "#ff7a7a",
  "#5eead4",
  "#f5a623",
  "#93c5fd",
  "#fda4af",
];

export const EDGE_META: Record<
  EdgeType,
  { label: string; color: string; description: string }
> = {
  pipeline: {
    label: "Pipeline",
    color: "#3dff8f",
    description: "Output of one tool feeds the next step",
  },
  similar: {
    label: "Similar",
    color: "#4dd8f0",
    description: "Alternatives for roughly the same job",
  },
  complementary: {
    label: "Complementary",
    color: "#ffc857",
    description: "Commonly used together in one workflow",
  },
  category: {
    label: "Category",
    color: "#546e62",
    description: "Tool belongs to this category hub",
  },
  language: {
    label: "Shared language",
    color: "#84a094",
    description: "Written in the same language (weak signal)",
  },
};

type Curated = [string, string, Exclude<EdgeType, "category" | "language">, string];

/**
 * Curated relationships, authored against the seed catalog.
 * Pipeline direction matters: [from, to, "pipeline", why].
 */
export const CURATED_RELATIONSHIPS: Curated[] = [
  // --- Recon -> web pipeline (the classic bug-bounty chain) ---
  ["subfinder", "httpx", "pipeline", "Enumerated subdomains probed for live HTTP services"],
  ["amass", "httpx", "pipeline", "Mapped assets probed for live HTTP services"],
  ["theharvester", "httpx", "pipeline", "Harvested hosts probed for live HTTP services"],
  ["httpx", "nuclei", "pipeline", "Live hosts scanned with vulnerability templates"],
  ["subfinder", "nuclei", "pipeline", "Subdomains scanned directly when probing is skipped"],
  ["nmap", "nuclei", "pipeline", "Open ports and services targeted with templates"],
  ["nmap", "nikto", "pipeline", "Discovered web servers checked for known issues"],
  ["nmap", "metasploit", "pipeline", "Fingerprinted services matched to exploit modules"],
  ["gobuster", "ffuf", "pipeline", "Discovered paths fuzzed deeper for parameters"],
  ["httpx", "ffuf", "pipeline", "Live hosts fuzzed for hidden content"],

  // --- Wordlists / payloads feed the fuzzers and crackers ---
  ["seclists", "ffuf", "pipeline", "Wordlists drive content and parameter fuzzing"],
  ["seclists", "gobuster", "pipeline", "Wordlists drive URI and DNS brute-forcing"],
  ["seclists", "hydra", "pipeline", "Password lists drive login auditing"],
  ["seclists", "john-the-ripper", "pipeline", "Wordlists feed offline hash cracking"],
  ["payloads-all-the-things", "sqlmap", "pipeline", "Injection payloads and bypasses inform sqlmap runs"],
  ["payloads-all-the-things", "ffuf", "pipeline", "Payload lists fuzzed into request parameters"],

  // --- Credential capture -> cracking ---
  ["responder", "hashcat", "pipeline", "Captured NetNTLM hashes cracked offline"],
  ["responder", "john-the-ripper", "pipeline", "Captured hashes cracked offline"],
  ["aircrack-ng", "hashcat", "pipeline", "Captured WPA handshakes cracked on GPU"],
  ["aircrack-ng", "john-the-ripper", "pipeline", "Captured WPA handshakes cracked offline"],
  ["kismet", "aircrack-ng", "pipeline", "Surveyed networks targeted for handshake capture"],

  // --- Active Directory cluster ---
  ["netexec", "bloodhound", "pipeline", "Enumerated AD objects reveal attack paths"],
  ["impacket", "bloodhound", "complementary", "Protocol tooling acts on paths BloodHound reveals"],
  ["bloodhound", "metasploit", "complementary", "Attack paths executed with framework modules"],
  ["impacket", "metasploit", "complementary", "Protocol exploits alongside framework modules"],
  ["responder", "netexec", "complementary", "Poisoned authentication relayed/enumerated internally"],
  ["impacket", "netexec", "similar", "Both enumerate and execute across Windows networks"],

  // --- Similar: pick-one alternatives ---
  ["subfinder", "amass", "similar", "Both enumerate subdomains and attack surface"],
  ["subfinder", "theharvester", "similar", "Both gather subdomains from public sources"],
  ["amass", "theharvester", "similar", "Both map external assets from OSINT"],
  ["sherlock", "theharvester", "similar", "Both hunt people and accounts from public sources"],
  ["nuclei", "nikto", "similar", "Both scan web servers for known vulnerabilities"],
  ["nuclei", "owasp-zap", "similar", "Both scan web apps for vulnerabilities"],
  ["owasp-zap", "nikto", "similar", "Both audit web servers and applications"],
  ["hashcat", "john-the-ripper", "similar", "Both crack password hashes offline"],
  ["seclists", "payloads-all-the-things", "similar", "Both are reference collections testers reach for"],
  ["wazuh", "suricata", "similar", "Both detect intrusions and monitor threats"],

  // --- Complementary: used together ---
  ["nmap", "wireshark", "complementary", "Scan first, then inspect the packets up close"],
  ["wireshark", "suricata", "complementary", "IDS alerts investigated at packet level"],
  ["hydra", "hashcat", "complementary", "Online login auditing plus offline hash cracking"],
  ["hydra", "john-the-ripper", "complementary", "Online login auditing plus offline hash cracking"],
  ["sqlmap", "owasp-zap", "complementary", "Proxy finds injection points, sqlmap exploits them"],
  ["sqlmap", "nuclei", "complementary", "Template hits confirmed and exploited for SQLi"],
  ["cyberchef", "volatility-3", "complementary", "Decode artifacts pulled from memory images"],
  ["cyberchef", "autopsy", "complementary", "Decode artifacts recovered from disk images"],
  ["volatility-3", "autopsy", "complementary", "Memory and disk forensics side by side"],
  ["lynis", "wazuh", "complementary", "Host hardening audits feed the SIEM picture"],
  ["lynis", "suricata", "complementary", "Hardening plus network intrusion detection"],
  ["sherlock", "subfinder", "complementary", "People OSINT alongside infrastructure recon"],
  ["metasploit", "hydra", "complementary", "Credential attacks alongside exploitation"],
  ["nmap", "netexec", "complementary", "Port scan, then Windows service enumeration"],
  ["cyberchef", "hashcat", "complementary", "Identify and decode hashes before cracking"],
];

const WIDTH = 1080;
const HEIGHT = 720;

function nodeRadius(stars: number): number {
  // Log scale: 2.9k -> ~11, 74k -> ~21
  const r = 7 + Math.log10(Math.max(stars, 100)) * 3.1;
  return Math.min(22, Math.max(10, r));
}

export function buildToolGraph(
  tools: Tool[],
  categories: Category[],
): ToolGraphData {
  const sortedCats = [...categories].sort((a, b) => a.sort_order - b.sort_order);
  const catBySlug = new Map(sortedCats.map((c) => [c.slug, c]));
  // Tools whose category is missing from the category list still get a hub.
  for (const t of tools) {
    if (!catBySlug.has(t.category)) {
      const synth: Category = {
        name: t.category,
        slug: t.category,
        icon: "◎",
        description: "",
        sort_order: 999,
      };
      catBySlug.set(t.category, synth);
      sortedCats.push(synth);
    }
  }
  const activeCats = sortedCats.filter((c) =>
    tools.some((t) => t.category === c.slug),
  );
  const colorOf = (slug: string, i: number) =>
    CATEGORY_COLORS[slug] ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length];

  const graphCategories: GraphCategory[] = activeCats.map((c, i) => ({
    slug: c.slug,
    name: c.name,
    icon: c.icon,
    color: colorOf(c.slug, i),
    count: tools.filter((t) => t.category === c.slug).length,
  }));
  const colorByCat = new Map(graphCategories.map((c) => [c.slug, c.color]));

  const toolBySlug = new Map(tools.map((t) => [t.slug, t]));
  const edges: GraphEdge[] = [];
  const pairKey = (a: string, b: string) => [a, b].sort().join("|");
  const curatedPairs = new Set<string>();
  const degree = new Map<string, number>();

  for (const [a, b, type, label] of CURATED_RELATIONSHIPS) {
    if (!toolBySlug.has(a) || !toolBySlug.has(b) || a === b) continue;
    const key = pairKey(a, b);
    if (curatedPairs.has(key)) continue;
    curatedPairs.add(key);
    edges.push({
      id: `${type}:${a}->${b}`,
      source: a,
      target: b,
      type,
      label,
      directed: type === "pipeline",
    });
    degree.set(a, (degree.get(a) ?? 0) + 1);
    degree.set(b, (degree.get(b) ?? 0) + 1);
  }

  for (const t of tools) {
    edges.push({
      id: `category:${t.slug}->${t.category}`,
      source: t.slug,
      target: `cat:${t.category}`,
      type: "category",
      label: `In ${catBySlug.get(t.category)?.name ?? t.category}`,
      directed: false,
    });
  }

  // Weak derived edges: shared implementation language. Skip placeholder
  // languages ("—") and pairs already joined by a curated edge.
  const byLanguage = new Map<string, Tool[]>();
  for (const t of tools) {
    const lang = t.language?.trim();
    if (!lang || lang === "—" || lang === "-") continue;
    byLanguage.set(lang, [...(byLanguage.get(lang) ?? []), t]);
  }
  for (const [lang, group] of byLanguage) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i].slug;
        const b = group[j].slug;
        if (curatedPairs.has(pairKey(a, b))) continue;
        edges.push({
          id: `language:${a}->${b}`,
          source: a,
          target: b,
          type: "language",
          label: `Both written in ${lang}`,
          directed: false,
        });
      }
    }
  }

  // ---- Layout: radial clusters + deterministic relaxation ----
  const cx = WIDTH / 2;
  const cy = HEIGHT / 2;
  const hubPos = new Map<string, { x: number; y: number }>();
  activeCats.forEach((c, i) => {
    const angle = (i / Math.max(activeCats.length, 1)) * Math.PI * 2 - Math.PI / 2;
    // Single category: centre it instead of ringing it.
    const rx = activeCats.length === 1 ? 0 : WIDTH * 0.33;
    const ry = activeCats.length === 1 ? 0 : HEIGHT * 0.32;
    hubPos.set(c.slug, { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry });
  });

  interface Body {
    id: string;
    x: number;
    y: number;
    ax: number;
    ay: number;
    r: number;
    hub: boolean;
    /** horizontal padding so the centred label never clips the viewBox */
    padX: number;
  }
  const bodies: Body[] = [];
  for (const c of activeCats) {
    const p = hubPos.get(c.slug)!;
    bodies.push({
      id: `cat:${c.slug}`,
      x: p.x,
      y: p.y,
      ax: p.x,
      ay: p.y,
      r: 24,
      hub: true,
      padX: Math.min(92, Math.max(58, c.name.length * 3.9)),
    });
  }
  for (const c of activeCats) {
    const members = tools
      .filter((t) => t.category === c.slug)
      .sort((a, b) => b.stars - a.stars);
    const hub = hubPos.get(c.slug)!;
    const outward = Math.atan2(hub.y - cy, hub.x - cx);
    members.forEach((t, i) => {
      const spread = members.length === 1 ? 0 : (i / (members.length - 1) - 0.5) * 2.4;
      const angle = outward + spread;
      const dist = 92 + (i % 2) * 34;
      const x = hub.x + Math.cos(angle) * dist;
      const y = hub.y + Math.sin(angle) * dist * 0.82;
      bodies.push({
        id: t.slug,
        x,
        y,
        ax: x,
        ay: y,
        r: nodeRadius(t.stars),
        hub: false,
        padX: Math.min(88, Math.max(46, t.name.length * 3.5)),
      });
    });
  }

  const bodyById = new Map(bodies.map((b) => [b.id, b]));
  const springs = edges
    .filter((e) => e.type !== "language")
    .map((e) => ({
      a: bodyById.get(e.source)!,
      b: bodyById.get(e.target)!,
      rest: e.type === "category" ? 108 : 150,
      k: e.type === "category" ? 0.012 : 0.004,
    }))
    .filter((s) => s.a && s.b);

  for (let iter = 0; iter < 260; iter++) {
    const fx = new Map<string, number>();
    const fy = new Map<string, number>();
    const add = (id: string, x: number, y: number) => {
      fx.set(id, (fx.get(id) ?? 0) + x);
      fy.set(id, (fy.get(id) ?? 0) + y);
    };
    // Pairwise repulsion (40 bodies: trivial cost, fully deterministic).
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) {
          dx = (i - j) * 0.7 + 0.3;
          dy = 0.4;
          d2 = dx * dx + dy * dy;
        }
        const d = Math.sqrt(d2);
        const minD = a.r + b.r + 34;
        const force = d < minD ? ((minD - d) / d) * 0.55 : 260 / d2;
        add(a.id, dx * force, dy * force);
        add(b.id, -dx * force, -dy * force);
      }
    }
    for (const s of springs) {
      const dx = s.b.x - s.a.x;
      const dy = s.b.y - s.a.y;
      const d = Math.max(Math.hypot(dx, dy), 1);
      const f = ((d - s.rest) / d) * s.k * 10;
      add(s.a.id, dx * f, dy * f);
      add(s.b.id, -dx * f, -dy * f);
    }
    for (const b of bodies) {
      const anchorK = b.hub ? 0.09 : 0.016;
      add(b.id, (b.ax - b.x) * anchorK, (b.ay - b.y) * anchorK);
    }
    for (const b of bodies) {
      const step = b.hub ? 0.35 : 0.6;
      b.x += Math.max(-6, Math.min(6, (fx.get(b.id) ?? 0) * step));
      b.y += Math.max(-6, Math.min(6, (fy.get(b.id) ?? 0) * step));
      b.x = Math.max(b.padX, Math.min(WIDTH - b.padX, b.x));
      b.y = Math.max(b.r + 22, Math.min(HEIGHT - b.r - 30, b.y));
    }
  }

  const nodes: GraphNode[] = [
    ...activeCats.map((c) => {
      const b = bodyById.get(`cat:${c.slug}`)!;
      return {
        id: b.id,
        kind: "category" as const,
        slug: c.slug,
        name: c.name,
        tagline: c.description,
        category: c.slug,
        categoryName: c.name,
        difficulty: null,
        stars: 0,
        language: "",
        platforms: [],
        featured: false,
        icon: c.icon,
        color: colorByCat.get(c.slug) ?? "#3dff8f",
        degree: tools.filter((t) => t.category === c.slug).length,
        x: Math.round(b.x * 10) / 10,
        y: Math.round(b.y * 10) / 10,
        r: b.r,
      };
    }),
    ...tools.map((t) => {
      const b = bodyById.get(t.slug)!;
      return {
        id: t.slug,
        kind: "tool" as const,
        slug: t.slug,
        name: t.name,
        tagline: t.tagline,
        category: t.category,
        categoryName: catBySlug.get(t.category)?.name ?? t.category,
        difficulty: t.difficulty,
        stars: t.stars,
        language: t.language,
        platforms: t.platforms ?? [],
        featured: t.featured,
        icon: "",
        color: colorByCat.get(t.category) ?? "#3dff8f",
        degree: degree.get(t.slug) ?? 0,
        x: Math.round(b.x * 10) / 10,
        y: Math.round(b.y * 10) / 10,
        r: b.r,
      };
    }),
  ];

  const byType: Record<EdgeType, number> = {
    category: 0,
    pipeline: 0,
    similar: 0,
    complementary: 0,
    language: 0,
  };
  for (const e of edges) byType[e.type]++;

  return {
    nodes,
    edges,
    categories: graphCategories,
    stats: {
      tools: tools.length,
      categories: activeCats.length,
      curated: byType.pipeline + byType.similar + byType.complementary,
      categoryEdges: byType.category,
      languageEdges: byType.language,
      byType,
    },
    width: WIDTH,
    height: HEIGHT,
  };
}
