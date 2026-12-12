"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchIcon } from "@/components/icons";
import { DIFFICULTIES, type Category } from "@/lib/types";

export default function ToolFilters({
  categories,
  languages,
  platforms,
}: {
  categories: Category[];
  languages: string[];
  platforms: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }

  const selectClass =
    "rounded-xl border border-ink-600/80 bg-ink-900/80 px-3 py-2.5 font-mono text-[13px] text-mist-100 outline-none backdrop-blur transition hover:border-ink-500 focus:border-phosphor-500/70 focus:ring-2 focus:ring-phosphor-500/20";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 rounded-2xl border border-ink-600/80 bg-ink-900/80 px-3 backdrop-blur transition duration-300 focus-within:border-phosphor-500/70 focus-within:shadow-glow">
        <SearchIcon className="h-5 w-5 shrink-0 text-phosphor-400" />
        <input
          defaultValue={params.get("q") ?? ""}
          onChange={(e) => update("q", e.target.value)}
          placeholder="Search by name, keyword, language…"
          className="w-full bg-transparent py-3 font-mono text-sm placeholder:text-mist-700 focus:outline-none"
          aria-label="Search tools"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <select
          className={selectClass}
          value={params.get("category") ?? ""}
          onChange={(e) => update("category", e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={params.get("difficulty") ?? ""}
          onChange={(e) => update("difficulty", e.target.value)}
          aria-label="Filter by difficulty"
        >
          <option value="">Any difficulty</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={params.get("language") ?? ""}
          onChange={(e) => update("language", e.target.value)}
          aria-label="Filter by language"
        >
          <option value="">Any language</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={params.get("platform") ?? ""}
          onChange={(e) => update("platform", e.target.value)}
          aria-label="Filter by platform"
        >
          <option value="">Any platform</option>
          {platforms.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          className={selectClass}
          value={params.get("sort") ?? "stars"}
          onChange={(e) => update("sort", e.target.value)}
          aria-label="Sort tools"
        >
          <option value="stars">Sort: most stars</option>
          <option value="name">Sort: name A–Z</option>
          <option value="newest">Sort: newest</option>
        </select>
      </div>
    </div>
  );
}
