"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatStars, type Tool } from "@/lib/types";

export default function ToolsTable() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    const { data, error: err } = await supabase
      .from("tools")
      .select("*")
      .order("name");
    if (err) setError(err.message);
    else setTools((data ?? []) as Tool[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleFeatured(tool: Tool) {
    const supabase = createClient();
    if (!supabase || !tool.id) return;
    const { error: err } = await supabase
      .from("tools")
      .update({ featured: !tool.featured })
      .eq("id", tool.id);
    if (err) setError(err.message);
    else load();
  }

  async function remove(tool: Tool) {
    if (!confirm(`Delete "${tool.name}" permanently?`)) return;
    const supabase = createClient();
    if (!supabase || !tool.id) return;
    const { error: err } = await supabase
      .from("tools")
      .delete()
      .eq("id", tool.id);
    if (err) setError(err.message);
    else load();
  }

  if (loading)
    return <p className="font-mono text-sm text-mist-500">Loading tools…</p>;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="font-mono text-sm text-mist-500">
          {tools.length} tools in the atlas
        </p>
        <Link href="/admin/tools/new" className="btn-primary px-4 py-2">
          + Add tool
        </Link>
      </div>
      {error && (
        <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] text-red-300">
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-ink-700 bg-ink-850">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink-700 font-mono text-[11px] uppercase tracking-widest text-mist-500">
              <th className="px-4 py-3">Tool</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Stars</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-700/60">
            {tools.map((tool) => (
              <tr key={tool.id ?? tool.slug} className="hover:bg-ink-800/60">
                <td className="px-4 py-3">
                  <span className="font-mono font-bold">{tool.name}</span>
                  <span className="block font-mono text-xs text-mist-700">
                    /tools/{tool.slug}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[13px] text-mist-300">
                  {tool.category}
                </td>
                <td className="px-4 py-3 text-mist-300">{tool.difficulty}</td>
                <td className="px-4 py-3 font-mono text-amber2-400">
                  ★ {formatStars(tool.stars)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleFeatured(tool)}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition ${
                      tool.featured
                        ? "border-phosphor-500/50 bg-phosphor-500/15 text-phosphor-300"
                        : "border-ink-600 text-mist-500 hover:text-mist-300"
                    }`}
                  >
                    {tool.featured ? "featured" : "—"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/tools/${tool.id}/edit`}
                    className="mr-3 font-mono text-[13px] text-phosphor-300 hover:underline"
                  >
                    edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(tool)}
                    className="font-mono text-[13px] text-red-400 hover:underline"
                  >
                    delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
