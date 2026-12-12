"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DIFFICULTIES, slugify, type Category, type Tool } from "@/lib/types";

const PLATFORM_OPTIONS = ["Linux", "macOS", "Windows", "Web"];

export default function ToolForm({ toolId }: { toolId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [platforms, setPlatforms] = useState<string[]>(["Linux"]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(toolId));
  const [initial, setInitial] = useState<Partial<Tool>>({});

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      if (!supabase) return;
      const { data: cats } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order");
      setCategories((cats ?? []) as Category[]);
      if (toolId) {
        const { data, error: err } = await supabase
          .from("tools")
          .select("*")
          .eq("id", toolId)
          .single();
        if (err) setError(err.message);
        else if (data) {
          setInitial(data as Tool);
          setPlatforms((data as Tool).platforms ?? []);
        }
        setLoading(false);
      }
    }
    load();
  }, [toolId]);

  function togglePlatform(p: string) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const payload = {
      name,
      slug: String(form.get("slug") ?? "").trim() || slugify(name),
      tagline: String(form.get("tagline") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      category: String(form.get("category") ?? ""),
      difficulty: String(form.get("difficulty") ?? "Beginner"),
      language: String(form.get("language") ?? "").trim() || "—",
      license: String(form.get("license") ?? "").trim(),
      github_url: String(form.get("github_url") ?? "").trim(),
      stars: Number(form.get("stars") ?? 0) || 0,
      install_command: String(form.get("install_command") ?? "").trim(),
      usage_example: String(form.get("usage_example") ?? "").trim(),
      featured: form.get("featured") === "on",
      platforms,
    };

    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = toolId
      ? await supabase.from("tools").update(payload).eq("id", toolId)
      : await supabase.from("tools").insert(payload);
    setBusy(false);
    if (err) {
      setError(err.message);
    } else {
      router.push("/admin/tools");
      router.refresh();
    }
  }

  if (loading)
    return <p className="font-mono text-sm text-mist-500">Loading tool…</p>;

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-ink-700 bg-ink-850/60 p-6 shadow-card sm:p-8"
    >
      <h2 className="text-xl font-bold">
        {toolId ? `Edit ${initial.name ?? "tool"}` : "Add a new tool"}
      </h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Name *</label>
          <input id="name" name="name" required defaultValue={initial.name ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="slug">Slug (blank = auto)</label>
          <input id="slug" name="slug" defaultValue={initial.slug ?? ""} className="input font-mono" placeholder="my-tool" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="tagline">Tagline *</label>
          <input id="tagline" name="tagline" required defaultValue={initial.tagline ?? ""} className="input" placeholder="One line that sells the tool" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Description *</label>
          <textarea id="description" name="description" required rows={4} defaultValue={initial.description ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="category">Category *</label>
          <select id="category" name="category" required defaultValue={initial.category ?? ""} className="input">
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="difficulty">Difficulty *</label>
          <select id="difficulty" name="difficulty" defaultValue={initial.difficulty ?? "Beginner"} className="input">
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="language">Primary language</label>
          <input id="language" name="language" defaultValue={initial.language ?? ""} className="input" placeholder="Go, Python, Rust…" />
        </div>
        <div>
          <label className="label" htmlFor="license">License</label>
          <input id="license" name="license" defaultValue={initial.license ?? ""} className="input" placeholder="MIT, GPL-3.0, Apache-2.0…" />
        </div>
        <div>
          <label className="label" htmlFor="github_url">GitHub URL *</label>
          <input id="github_url" name="github_url" required defaultValue={initial.github_url ?? ""} className="input font-mono" placeholder="https://github.com/owner/repo" />
        </div>
        <div>
          <label className="label" htmlFor="stars">GitHub stars</label>
          <input id="stars" name="stars" type="number" min={0} defaultValue={initial.stars ?? 0} className="input font-mono" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="install_command">Install command</label>
          <input id="install_command" name="install_command" defaultValue={initial.install_command ?? ""} className="input font-mono" placeholder="go install github.com/owner/repo@latest" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="usage_example">Usage example</label>
          <input id="usage_example" name="usage_example" defaultValue={initial.usage_example ?? ""} className="input font-mono" placeholder="tool -d example.com" />
        </div>
        <div>
          <span className="label">Platforms</span>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_OPTIONS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => togglePlatform(p)}
                className={`rounded-full border px-3 py-1.5 font-mono text-xs transition ${
                  platforms.includes(p)
                    ? "border-phosphor-500/60 bg-phosphor-500/15 text-phosphor-300"
                    : "border-ink-600 text-mist-500 hover:text-mist-300"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2.5 self-end pb-1 text-sm text-mist-300">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={initial.featured ?? false}
            className="h-4 w-4 accent-emerald-400"
          />
          Featured on homepage
        </label>
      </div>

      {error && (
        <p className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] text-red-300">
          {error}
        </p>
      )}

      <div className="mt-7 flex gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? "Saving…" : toolId ? "Save changes" : "Add tool"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/tools")}
          className="btn-ghost"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
