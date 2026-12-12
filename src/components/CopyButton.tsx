"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition duration-200 ${
        copied
          ? "border-phosphor-500/60 bg-phosphor-500/15 text-phosphor-300"
          : "border-ink-600 bg-ink-800/80 text-mist-300 hover:border-phosphor-500/50 hover:text-phosphor-300"
      }`}
      aria-label="Copy command"
    >
      {copied ? (
        <>
          <CheckIcon className="h-3.5 w-3.5 animate-pop" /> copied
        </>
      ) : (
        <>
          <CopyIcon className="h-3.5 w-3.5" /> copy
        </>
      )}
    </button>
  );
}
