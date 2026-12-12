"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { slugify, type Category } from "@/lib/types";

export default function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    const { data, error: err } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order");
    if (err) setError(err.message);
    else setCategories((data ?? []) as Category[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const payload = {
      name,
      slug: String(form.get("slug") ?? "").trim() || slugify(name),
      icon: String(form.get("icon") ?? "").trim() || "◎",
      description: String(form.get("description") ?? "").trim(),
      sort_order: Number(form.get("sort_order") ?? 0) || 0,
    };
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = editing?.id
      ? await supabase.from("categories").update(payload).eq("id", editing.id)
      : await supabase.from("categories").insert(payload);
    if (err) setError(err.message);
    else {
      setEditing(null);
      e.currentTarget.reset();
      load();
    }
  }

  async function remove(category: Category) {
    if (!confirm(`Delete category "${category.name}"? Tools in it keep the slug but lose their category page.`))
      return;
    const supabase = createClient();
    if (!supabase || !category.id) return;
    const { error: err } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);
    if (err) setError(err.message);
    else load();
  }

  if (loading)
    return <p className="font-mono text-sm text-mist-500">Loading categories…</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        {error && (
          <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] text-red-300">
            {error}
          </p>
        )}
        <ul className="divide-y divide-ink-700/60 rounded-xl border border-ink-700 bg-ink-850">
          {categories.map((c) => (
            <li key={c.id ?? c.slug} className="flex items-center gap-4 px-5 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-phosphor-500/30 bg-ink-900 font-mono text-lg text-phosphor-400">
                {c.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-sm font-bold">{c.name}</span>
                <span className="block truncate font-mono text-xs text-mist-700">
                  /categories/{c.slug} · order {c.sort_order}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setEditing(c)}
                className="font-mono text-[13px] text-phosphor-300 hover:underline"
              >
                edit
              </button>
              <button
                type="button"
                onClick={() => remove(c)}
                className="font-mono text-[13px] text-red-400 hover:underline"
              >
                delete
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form
        key={editing?.id ?? "new"}
        onSubmit={onSubmit}
        className="h-fit rounded-xl border border-ink-700 bg-ink-850/60 p-6 shadow-card lg:col-span-2"
      >
        <h2 className="text-lg font-bold">
          {editing ? `Edit ${editing.name}` : "Add a category"}
        </h2>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="name">Name *</label>
            <input id="name" name="name" required defaultValue={editing?.name ?? ""} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="slug">Slug</label>
              <input id="slug" name="slug" defaultValue={editing?.slug ?? ""} className="input font-mono" placeholder="auto" />
            </div>
            <div>
              <label className="label" htmlFor="icon">Icon</label>
              <input id="icon" name="icon" defaultValue={editing?.icon ?? ""} className="input font-mono" placeholder="◎" maxLength={2} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea id="description" name="description" rows={3} defaultValue={editing?.description ?? ""} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="sort_order">Sort order</label>
            <input id="sort_order" name="sort_order" type="number" defaultValue={editing?.sort_order ?? categories.length + 1} className="input font-mono" />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button type="submit" className="btn-primary">
            {editing ? "Save changes" : "Add category"}
          </button>
          {editing && (
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
