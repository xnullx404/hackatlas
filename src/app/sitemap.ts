import type { MetadataRoute } from "next";
import { COMPARISONS } from "@/lib/comparisons";
import { getCategories, getTools } from "@/lib/data";
import { LEARNING_MISSIONS } from "@/lib/learning-missions";

const BASE = "https://hackatlas.me";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const now = new Date();

  return [
    { url: BASE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/intelligence`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/tool-graph`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/missions`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/missions/learn`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...LEARNING_MISSIONS.map((m) => ({
      url: `${BASE}/missions/learn/${m.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    { url: `${BASE}/academy`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/compare`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...COMPARISONS.map((c) => ({
      url: `${BASE}/compare/${c.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    { url: `${BASE}/tools`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/categories`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/submit`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    ...categories.map((c) => ({
      url: `${BASE}/categories/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...tools.map((t) => ({
      url: `${BASE}/tools/${t.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
