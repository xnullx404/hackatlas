export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface Category {
  id?: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sort_order: number;
}

export interface Tool {
  id?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  /** category slug */
  category: string;
  difficulty: Difficulty;
  language: string;
  license: string;
  github_url: string;
  stars: number;
  install_command: string;
  usage_example: string;
  featured: boolean;
  platforms: string[];
  created_at?: string;
}

export interface Submission {
  id?: string;
  tool_name: string;
  github_url: string;
  category: string;
  description: string;
  submitter_name?: string | null;
  submitter_email?: string | null;
  /** auth.users id when submitted while logged in, else null */
  submitted_by?: string | null;
  status: "pending" | "approved" | "rejected";
  created_at?: string;
}

export type Role = "user" | "admin";

export interface Profile {
  id: string;
  email: string | null;
  role: Role;
  created_at?: string;
}

export interface Bookmark {
  user_id: string;
  tool_slug: string;
  created_at?: string;
}

export const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];

export function formatStars(stars: number): string {
  if (stars >= 1000) {
    const v = stars / 1000;
    return `${v >= 100 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(stars);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
