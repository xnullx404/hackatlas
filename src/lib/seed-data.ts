import categoriesJson from "./seed-categories.json";
import tools1 from "./seed-tools-1.json";
import tools2 from "./seed-tools-2.json";
import tools3 from "./seed-tools-3.json";
import tools4 from "./seed-tools-4.json";
import tools5 from "./seed-tools-5.json";
import tools6 from "./seed-tools-6.json";
import type { Category, Tool } from "./types";

/**
 * Bundled seed catalog. Used as demo-mode data when Supabase env vars are
 * absent, and as the source for supabase/seed.sql (npm run seed:sql).
 */
export const seedCategories: Category[] = categoriesJson as Category[];

export const seedTools: Tool[] = [
  ...(tools1 as Tool[]),
  ...(tools2 as Tool[]),
  ...(tools3 as Tool[]),
  ...(tools4 as Tool[]),
  ...(tools5 as Tool[]),
  ...(tools6 as Tool[]),
];
