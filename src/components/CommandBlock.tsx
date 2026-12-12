import CopyButton from "./CopyButton";

export default function CommandBlock({
  title,
  command,
}: {
  title: string;
  command: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-700 bg-ink-900">
      <div className="flex items-center justify-between border-b border-ink-700 bg-ink-850 px-4 py-2">
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-mist-500">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber2-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-phosphor-500/70" />
          </span>
          {title}
        </span>
        <CopyButton text={command} />
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-phosphor-300">
        <code>
          <span className="mr-2 select-none text-mist-700">$</span>
          {command}
        </code>
      </pre>
    </div>
  );
}
