import CopyButton from "./CopyButton";

/** Lightweight shell tinting: program, flags, strings, URLs, placeholders. */
function tintCommand(command: string) {
  const tokens = command.split(/(\s+)/);
  let seenProgram = false;
  return tokens.map((token, i) => {
    if (/^\s+$/.test(token)) return <span key={i}>{token}</span>;
    let cls = "text-mist-100";
    if (!seenProgram && !/^(sudo|doas)$/.test(token)) {
      cls = "font-semibold text-phosphor-300";
      seenProgram = true;
    } else if (/^(sudo|doas)$/.test(token)) {
      cls = "text-red-300";
    } else if (/^-{1,2}[\w-]+/.test(token)) {
      cls = "text-signal-300";
    } else if (/^["'].*["']$/.test(token)) {
      cls = "text-amber2-300";
    } else if (/^(https?:\/\/|[\w.-]+\.[a-z]{2,}(\/\S*)?)$/i.test(token)) {
      cls = "text-amber2-300 underline decoration-amber2-500/40 underline-offset-4";
    } else if (/^(<[^>]+>|\{[^}]+\}|\$[A-Z_]+)$/.test(token)) {
      cls = "text-violet-300";
    } else if (/^(\||&&|;|>|>>)$/.test(token)) {
      cls = "text-mist-500";
    }
    return (
      <span key={i} className={cls}>
        {token}
      </span>
    );
  });
}

export default function CommandBlock({
  title,
  command,
}: {
  title: string;
  command: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-600/70 bg-ink-950/90 shadow-terminal">
      <div className="flex items-center gap-3 border-b border-ink-700/80 bg-gradient-to-b from-ink-800/90 to-ink-850/90 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber2-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-phosphor-500/80" />
        </span>
        <span className="flex items-center gap-2 rounded-md border border-ink-600/70 bg-ink-900 px-2.5 py-0.5 font-mono text-[11px] text-mist-300">
          <span className="h-1.5 w-1.5 rounded-full bg-phosphor-400" />
          {title}
          <span className="text-mist-700">· bash</span>
        </span>
        <span className="ml-auto">
          <CopyButton text={command} />
        </span>
      </div>
      <pre className="overflow-x-auto bg-[radial-gradient(600px_160px_at_20%_0%,rgba(23,224,110,0.07),transparent)] px-5 py-4 font-mono text-[13px] leading-relaxed">
        <code>
          <span className="mr-2.5 select-none font-semibold text-phosphor-400">
            $
          </span>
          {tintCommand(command)}
        </code>
      </pre>
    </div>
  );
}
