"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";

type State = "idle" | "sending" | "done" | "error" | "demo";

export default function SubmitForm({ categories }: { categories: Category[] }) {
  const { user } = useAuth();
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      tool_name: String(form.get("tool_name") ?? "").trim(),
      github_url: String(form.get("github_url") ?? "").trim(),
      category: String(form.get("category") ?? ""),
      description: String(form.get("description") ?? "").trim(),
      submitter_name: String(form.get("submitter_name") ?? "").trim() || null,
      submitter_email:
        String(form.get("submitter_email") ?? "").trim() || user?.email || null,
      submitted_by: user?.id ?? null,
      status: "pending",
    };

    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(payload.github_url)) {
      setState("error");
      setMessage("Please enter a valid GitHub repository URL, e.g. https://github.com/owner/repo");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setState("demo");
      return;
    }

    setState("sending");
    const { error } = await supabase.from("submissions").insert(payload);
    if (error) {
      setState("error");
      setMessage(`Submission failed: ${error.message}`);
    } else {
      setState("done");
      e.currentTarget.reset();
    }
  }

  if (state === "done") {
    return (
      <div className="glass animate-rise rounded-3xl border-phosphor-500/40 px-6 py-10 text-center">
        <p className="font-mono text-2xl text-phosphor-300">✓ submitted</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mist-300">
          Thanks — your tool is in the review queue. If it is open source,
          maintained, and useful, it will appear on the atlas soon.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="tool_name">Tool name *</label>
          <input id="tool_name" name="tool_name" required className="input" placeholder="e.g. Katana" />
        </div>
        <div>
          <label className="label" htmlFor="category">Category *</label>
          <select id="category" name="category" required className="input" defaultValue="">
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="github_url">GitHub repository URL *</label>
        <input
          id="github_url"
          name="github_url"
          type="url"
          pattern="https://github\.com/.+"
          title="A GitHub repository URL, e.g. https://github.com/owner/repo"
          required
          className="input font-mono"
          placeholder="https://github.com/projectdiscovery/katana"
        />
      </div>
      <div>
        <label className="label" htmlFor="description">Why does it belong on the atlas? *</label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          className="input"
          placeholder="What it does, who it is for, and why it beats the alternatives…"
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="submitter_name">Your name (optional)</label>
          <input id="submitter_name" name="submitter_name" className="input" placeholder="For credit on the listing" />
        </div>
        <div>
          <label className="label" htmlFor="submitter_email">Your email (optional)</label>
          <input id="submitter_email" name="submitter_email" type="email" className="input" placeholder="Only used to reply about this submission" />
        </div>
      </div>

      {state === "error" && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] text-red-300">
          {message}
        </p>
      )}
      {state === "demo" && (
        <p className="rounded-lg border border-amber2-500/40 bg-amber2-500/10 px-4 py-3 font-mono text-[13px] leading-relaxed text-amber2-400">
          Demo mode: Supabase is not connected yet, so submissions cannot be
          saved. The site owner needs to add the Supabase env vars (see README).
        </p>
      )}

      <button type="submit" disabled={state === "sending"} className="btn-primary w-full sm:w-auto">
        {state === "sending" ? "Submitting…" : "Submit for review →"}
      </button>
      <p className="font-mono text-xs leading-relaxed text-mist-700">
        // open-source tools only. submissions are reviewed before publishing.
        {user
          ? " you are logged in — track this submission under Bookmarks."
          : " log in first if you want to track your submission."}
      </p>
    </form>
  );
}
