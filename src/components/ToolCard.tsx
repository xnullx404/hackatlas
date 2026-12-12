import Link from "next/link";
import BookmarkButton from "@/components/BookmarkButton";
import { formatStars, type Tool } from "@/lib/types";

const DIFFICULTY_STYLES: Record<Tool["difficulty"], string> = {
  Beginner: "border-phosphor-500/40 text-phosphor-300",
  Intermediate: "border-amber2-500/40 text-amber2-400",
  Advanced: "border-red-500/40 text-red-400",
};

export function DifficultyBadge({ difficulty }: { difficulty: Tool["difficulty"] }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px] ${DIFFICULTY_STYLES[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}

export default function ToolCard({
  tool,
  categoryName,
}: {
  tool: Tool;
  categoryName?: string;
}) {
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group relative flex flex-col rounded-xl border border-ink-700 bg-ink-850 p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-phosphor-500/50 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-mono text-base font-bold text-mist-100 transition group-hover:text-phosphor-300">
          {tool.name}
        </h3>
        <span className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-[13px] text-amber2-400">
            ★ {formatStars(tool.stars)}
          </span>
          <BookmarkButton slug={tool.slug} toolName={tool.name} />
        </span>
      </div>
      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-mist-300">
        {tool.tagline}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={tool.difficulty} />
        {tool.language !== "—" && (
          <span className="rounded-full border border-ink-600 px-2 py-0.5 font-mono text-[11px] text-mist-500">
            {tool.language}
          </span>
        )}
        {categoryName && (
          <span className="rounded-full border border-ink-600 px-2 py-0.5 font-mono text-[11px] text-mist-500">
            {categoryName}
          </span>
        )}
        {tool.featured && (
          <span className="rounded-full bg-phosphor-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-phosphor-300">
            featured
          </span>
        )}
      </div>
    </Link>
  );
}
