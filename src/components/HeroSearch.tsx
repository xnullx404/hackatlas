"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const QUICK = ["nmap", "subdomain", "sql injection", "password", "osint"];

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/tools?q=${encodeURIComponent(q.trim())}` : "/tools");
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form
        onSubmit={submit}
        className="flex items-center gap-2 rounded-xl border border-ink-600 bg-ink-850/90 p-2 shadow-card transition focus-within:border-phosphor-500/60 focus-within:shadow-glow"
      >
        <span className="pl-2 font-mono text-phosphor-400">⌕</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tools — try “nuclei”, “wifi”, “hash”…"
          className="w-full bg-transparent py-2 font-mono text-sm text-mist-100 placeholder:text-mist-700 focus:outline-none"
          aria-label="Search tools"
        />
        <button type="submit" className="btn-primary shrink-0 px-4 py-2">
          Search
        </button>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="font-mono text-xs text-mist-700">trending:</span>
        {QUICK.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => router.push(`/tools?q=${encodeURIComponent(term)}`)}
            className="rounded-full border border-ink-600 bg-ink-850 px-3 py-1 font-mono text-xs text-mist-300 transition hover:border-phosphor-500/50 hover:text-phosphor-300"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
