"use client";

import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="shrink-0 rounded-md border border-ink-600 bg-ink-800 px-2.5 py-1 font-mono text-[11px] text-mist-300 transition hover:border-phosphor-500/50 hover:text-phosphor-300"
      aria-label="Copy command"
    >
      {copied ? "copied ✓" : "copy"}
    </button>
  );
}
