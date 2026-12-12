import Link from "next/link";
import BookmarkButton from "@/components/BookmarkButton";
import { StarIcon } from "@/components/icons";
import { formatStars, type Tool } from "@/lib/types";

const DIFFICULTY_STYLES: Record<Tool["difficulty"], string> = {
  Beginner:
    "border-phosphor-500/40 bg-phosphor-500/10 text-phosphor-300",
  Intermediate:
    "border-amber2-500/40 bg-amber2-500/10 text-amber2-400",
  Advanced: "border-red-500/40 bg-red-500/10 text-red-300",
};

const DIFFICULTY_DOTS: Record<Tool["difficulty"], string> = {
  Beginner: "bg-phosphor-400",
  Intermediate: "bg-amber2-400",
  Advanced: "bg-red-400",
};

export function DifficultyBadge({ difficulty }: { difficulty: Tool["difficulty"] }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] ${DIFFICULTY_STYLES[difficulty]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DIFFICULTY_DOTS[difficulty]}`} />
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
      className="card-sheen group relative flex h-full flex-col rounded-2xl border border-ink-700/80 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-5 shadow-card backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-phosphor-500/50 hover:shadow-lift"
    >
      {/* top accent line */}
      <span
        aria-hidden="true"
        className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-phosphor-400/0 to-transparent transition duration-300 group-hover:via-phosphor-400/70"
      />
      <div className="relative flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-bold tracking-tight text-mist-100 transition group-hover:text-phosphor-300">
          {tool.name}
        </h3>
        <span className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber2-500/30 bg-amber2-500/10 px-2 py-0.5 font-mono text-[12px] font-semibold text-amber2-400">
            <StarIcon className="h-3 w-3" />
            {formatStars(tool.stars)}
          </span>
          <BookmarkButton slug={tool.slug} toolName={tool.name} />
        </span>
      </div>
      <p className="relative mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-mist-300">
        {tool.tagline}
      </p>
      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        <DifficultyBadge difficulty={tool.difficulty} />
        {tool.language !== "—" && (
          <span className="rounded-full border border-ink-600/80 bg-ink-900/60 px-2 py-0.5 font-mono text-[11px] text-mist-500">
            {tool.language}
          </span>
        )}
        {categoryName && (
          <span className="rounded-full border border-ink-600/80 bg-ink-900/60 px-2 py-0.5 font-mono text-[11px] text-mist-500">
            {categoryName}
          </span>
        )}
        {tool.featured && (
          <span className="rounded-full bg-gradient-to-r from-phosphor-500/25 to-signal-400/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-phosphor-300">
            featured
          </span>
        )}
      </div>
    </Link>
  );
}
