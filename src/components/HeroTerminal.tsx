"use client";

import { useEffect, useRef, useState } from "react";

type Script = { command: string; output: string[] };

const SCRIPTS: Script[] = [
  {
    command: "nmap -sV -sC scanme.nmap.org",
    output: [
      "PORT    STATE SERVICE  VERSION",
      "22/tcp  open  ssh      OpenSSH 8.9",
      "80/tcp  open  http     Apache 2.4.52",
      "Nmap done: 1 host up, 2 services mapped",
    ],
  },
  {
    command: "subfinder -d example.com -silent",
    output: [
      "api.example.com",
      "dev.example.com",
      "vpn.example.com",
      "[INF] Found 47 subdomains",
    ],
  },
  {
    command: "nuclei -u https://target.local -severity high",
    output: [
      "[exposed-panel] [http] [high] target.local/admin",
      "[missing-headers] [http] [low] target.local",
      "[INF] Scan complete in 12.4s",
    ],
  },
  {
    command: "hashcat -m 0 hashes.txt rockyou.txt",
    output: [
      "Status...........: Cracked",
      "Recovered........: 128/128 (100%)",
      "Speed............: 1842.1 MH/s",
    ],
  },
];

/**
 * Live hero terminal: types real tool commands, prints output lines,
 * then cycles. Pauses for prefers-reduced-motion (shows first script).
 */
export default function HeroTerminal() {
  const [scriptIndex, setScriptIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [shownLines, setShownLines] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const script = SCRIPTS[scriptIndex];
    if (reduced) {
      setTyped(script.command);
      setShownLines(script.output.length);
      return;
    }

    const later = (fn: () => void, ms: number) => {
      timers.current.push(setTimeout(fn, ms));
    };

    setTyped("");
    setShownLines(0);

    const typeSpeed = 42;
    script.command.split("").forEach((_, i) => {
      later(() => setTyped(script.command.slice(0, i + 1)), 350 + i * typeSpeed);
    });
    const typedAt = 350 + script.command.length * typeSpeed;
    script.output.forEach((_, i) => {
      later(() => setShownLines(i + 1), typedAt + 420 + i * 330);
    });
    const doneAt = typedAt + 420 + script.output.length * 330;
    later(
      () => setScriptIndex((i) => (i + 1) % SCRIPTS.length),
      doneAt + 2600,
    );

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [scriptIndex]);

  const script = SCRIPTS[scriptIndex];

  return (
    <div className="relative">
      {/* corner coordinates */}
      <span className="absolute -top-6 right-1 font-mono text-[10px] tracking-[0.2em] text-mist-700">
        27.7172° N · 85.3240° E
      </span>
      <div className="noise relative overflow-hidden rounded-2xl border border-ink-600/70 bg-ink-900/80 shadow-terminal backdrop-blur-md">
        {/* title bar */}
        <div className="relative flex items-center gap-3 border-b border-ink-700/80 bg-ink-850/80 px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber2-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-phosphor-500/80" />
          </span>
          <span className="rounded-md border border-ink-600/70 bg-ink-900 px-2.5 py-0.5 font-mono text-[11px] text-mist-300">
            bash — hackatlas
          </span>
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-phosphor-400" />
            live
          </span>
        </div>

        {/* scanline sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 h-16 animate-scan bg-gradient-to-b from-transparent via-phosphor-400/[0.045] to-transparent"
        />

        <div className="relative min-h-[218px] px-5 py-4 font-mono text-[13px] leading-[1.75] sm:text-sm">
          <p className="text-mist-500">
            <span className="text-signal-300">hacker@hackatlas</span>
            <span className="text-mist-700">:</span>
            <span className="text-amber2-400">~/arsenal</span>
            <span className="text-mist-700">$ </span>
            <span className="text-mist-100">{typed}</span>
            <span className="animate-blink text-phosphor-400">▊</span>
          </p>
          {script.output.slice(0, shownLines).map((line, i) => (
            <p
              key={`${scriptIndex}-${i}`}
              className={
                line.startsWith("[INF]") || line.includes("done")
                  ? "text-mist-500"
                  : "text-phosphor-300/90"
              }
            >
              {line}
            </p>
          ))}
        </div>

        <div className="relative flex items-center justify-between border-t border-ink-700/80 bg-ink-850/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mist-700">
          <span>sector: {String(scriptIndex + 1).padStart(2, "0")} / 04</span>
          <span className="hidden sm:inline">authorized labs only</span>
        </div>
      </div>
    </div>
  );
}
