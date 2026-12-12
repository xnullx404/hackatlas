"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { slugify, type Submission } from "@/lib/types";

const STATUS_STYLES: Record<Submission["status"], string> = {
  pending: "border-amber2-500/40 text-amber2-400",
  approved: "border-phosphor-500/40 text-phosphor-300",
  rejected: "border-red-500/40 text-red-400",
};

export default function SubmissionsReview() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    const { data, error: err } = await supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (err) setError(err.message);
    else setSubmissions((data ?? []) as Submission[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function approve(sub: Submission) {
    const supabase = createClient();
    if (!supabase || !sub.id) return;
    setBusyId(sub.id);
    setError("");
    // Create the tool from the submission, then mark it approved.
    // Fill in difficulty/language/license/install details afterwards via Edit.
    const { error: insertErr } = await supabase.from("tools").insert({
      name: sub.tool_name,
      slug: slugify(sub.tool_name),
      tagline: sub.description.slice(0, 140),
      description: sub.description,
      category: sub.category,
      difficulty: "Intermediate",
      language: "—",
      license: "",
      github_url: sub.github_url,
      stars: 0,
      install_command: "",
      usage_example: "",
      featured: false,
      platforms: ["Linux"],
    });
    if (insertErr) {
      setError(`Could not create tool: ${insertErr.message}`);
      setBusyId(null);
      return;
    }
    const { error: updateErr } = await supabase
      .from("submissions")
      .update({ status: "approved" })
      .eq("id", sub.id);
    if (updateErr) setError(updateErr.message);
    setBusyId(null);
    load();
  }

  async function reject(sub: Submission) {
    const supabase = createClient();
    if (!supabase || !sub.id) return;
    setBusyId(sub.id);
    const { error: err } = await supabase
      .from("submissions")
      .update({ status: "rejected" })
      .eq("id", sub.id);
    if (err) setError(err.message);
    setBusyId(null);
    load();
  }

  if (loading)
    return <p className="font-mono text-sm text-mist-500">Loading submissions…</p>;

  if (submissions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink-600 bg-ink-850 px-6 py-16 text-center">
        <p className="font-mono text-mist-300">Inbox zero — no submissions yet.</p>
        <p className="mt-2 text-sm text-mist-500">
          When visitors submit tools, they land here for review.
        </p>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] text-red-300">
          {error}
        </p>
      )}
      <ul className="space-y-4">
        {submissions.map((sub) => (
          <li
            key={sub.id}
            className="rounded-xl border border-ink-700 bg-ink-850 p-5 shadow-card"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-mono text-base font-bold">{sub.tool_name}</h3>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[11px] ${STATUS_STYLES[sub.status]}`}
              >
                {sub.status}
              </span>
              <span className="font-mono text-xs text-mist-500">
                {sub.category}
                {sub.created_at &&
                  ` · ${new Date(sub.created_at).toLocaleDateString()}`}
              </span>
            </div>
            <a
              href={sub.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block break-all font-mono text-[13px] text-phosphor-300 hover:underline"
            >
              {sub.github_url}
            </a>
            <p className="mt-2 text-sm leading-relaxed text-mist-300">
              {sub.description}
            </p>
            {(sub.submitter_name || sub.submitter_email) && (
              <p className="mt-2 font-mono text-xs text-mist-700">
                from {sub.submitter_name ?? "anonymous"}
                {sub.submitter_email && ` <${sub.submitter_email}>`}
              </p>
            )}
            {sub.status === "pending" && (
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  disabled={busyId === sub.id}
                  onClick={() => approve(sub)}
                  className="btn-primary px-4 py-2"
                >
                  {busyId === sub.id ? "Working…" : "Approve → create tool"}
                </button>
                <button
                  type="button"
                  disabled={busyId === sub.id}
                  onClick={() => reject(sub)}
                  className="btn-ghost px-4 py-2"
                >
                  Reject
                </button>
              </div>
            )}
            {sub.status === "approved" && (
              <p className="mt-3 font-mono text-xs text-mist-500">
                Tool created — polish its details under Admin → Tools → Edit.
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
