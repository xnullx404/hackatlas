import { seedCategories, seedTools } from "./seed-data";
import { createPublicClient } from "./supabase/public";
import type { Category, Tool } from "./types";

/**
 * Data access layer. When Supabase env vars are present, reads come from
 * Postgres; otherwise the bundled seed catalog is served (demo mode), so the
 * site is fully previewable before any account setup.
 */

export async function getCategories(): Promise<Category[]> {
  const supabase = createPublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!error && data && data.length > 0) return data as Category[];
  }
  return [...seedCategories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getTools(): Promise<Tool[]> {
  const supabase = createPublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("tools")
      .select("*")
      .order("stars", { ascending: false });
    if (!error && data && data.length > 0) return data as Tool[];
  }
  return [...seedTools].sort((a, b) => b.stars - a.stars);
}

export async function getToolBySlug(slug: string): Promise<Tool | null> {
  const tools = await getTools();
  return tools.find((t) => t.slug === slug) ?? null;
}

export async function getCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getRelatedTools(tool: Tool, limit = 3): Promise<Tool[]> {
  const tools = await getTools();
  return tools
    .filter((t) => t.category === tool.category && t.slug !== tool.slug)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, limit);
}

export interface ToolFilters {
  q?: string;
  category?: string;
  difficulty?: string;
  language?: string;
  platform?: string;
  sort?: "stars" | "name" | "newest";
}

export function filterTools(tools: Tool[], filters: ToolFilters): Tool[] {
  let result = [...tools];
  const q = filters.q?.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.language.toLowerCase().includes(q),
    );
  }
  if (filters.category)
    result = result.filter((t) => t.category === filters.category);
  if (filters.difficulty)
    result = result.filter((t) => t.difficulty === filters.difficulty);
  if (filters.language)
    result = result.filter((t) => t.language === filters.language);
  if (filters.platform)
    result = result.filter((t) => t.platforms.includes(filters.platform!));

  switch (filters.sort) {
    case "name":
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      result.sort((a, b) =>
        (b.created_at ?? "").localeCompare(a.created_at ?? ""),
      );
      break;
    default:
      result.sort((a, b) => b.stars - a.stars);
  }
  return result;
}
