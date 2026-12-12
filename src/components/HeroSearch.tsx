"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "@/components/icons";

const QUICK = ["nmap", "subdomain", "sql injection", "password", "osint"];

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/tools?q=${encodeURIComponent(q.trim())}` : "/tools");
  }

  return (
    <div className="w-full max-w-2xl">
      <form
        onSubmit={submit}
        className="flex items-center gap-2 rounded-2xl border border-ink-600/80 bg-ink-900/80 p-2 shadow-card backdrop-blur transition duration-300 focus-within:border-phosphor-500/70 focus-within:shadow-glow"
      >
        <SearchIcon className="ml-2.5 h-5 w-5 shrink-0 text-phosphor-400" />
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
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-mist-700">trending:</span>
        {QUICK.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => router.push(`/tools?q=${encodeURIComponent(term)}`)}
            className="rounded-full border border-ink-600/80 bg-ink-900/60 px-3 py-1 font-mono text-xs text-mist-300 backdrop-blur transition duration-200 hover:-translate-y-px hover:border-phosphor-500/60 hover:text-phosphor-300 hover:shadow-glow-sm"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
