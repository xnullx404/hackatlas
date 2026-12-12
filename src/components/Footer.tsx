import Link from "next/link";
import { ArrowRightIcon, CrosshairIcon } from "@/components/icons";

const EXPLORE = [
  { href: "/tools", label: "All tools" },
  { href: "/categories", label: "Categories" },
  { href: "/submit", label: "Submit a tool" },
  { href: "/about", label: "About" },
  { href: "/bookmarks", label: "My bookmarks" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-ink-700/60 bg-ink-900/70 backdrop-blur">
      <div
        aria-hidden="true"
        className="bg-topo pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-phosphor-500/40 to-transparent"
      />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-phosphor-500/40 bg-gradient-to-b from-ink-800 to-ink-900 text-phosphor-400">
              <CrosshairIcon className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight">
              hack<span className="text-gradient">atlas</span>
            </span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist-500">
            A curated atlas of open-source ethical hacking tools from GitHub —
            mapped by category, rated by difficulty, ready to install.
          </p>
          <p className="mt-5 font-mono text-xs text-mist-700">
            <span className="text-phosphor-400">$</span> whoami → a
            cybersecurity student, building in public
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-mist-700">
            27.7172° N · 85.3240° E — Kathmandu sector
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-mist-500">
            Explore
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {EXPLORE.map((item) => (
              <li key={item.href}>
                <Link
                  className="group inline-flex items-center gap-1.5 text-mist-300 transition hover:text-phosphor-300"
                  href={item.href}
                >
                  <ArrowRightIcon className="h-3 w-3 -translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                  <span className="-ml-4 transition duration-200 group-hover:ml-0">
                    {item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-mist-500">
            Ground rules
          </p>
          <p className="mt-4 text-sm leading-relaxed text-mist-500">
            Every tool listed here is dual-use. Use them only on systems you
            own or have explicit written permission to test. Labs, CTFs, and
            authorized engagements only.
          </p>
          <Link
            href="/disclaimer"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-[13px] text-amber2-400 transition hover:gap-2.5 hover:text-amber2-300"
          >
            Read the disclaimer
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      <div className="relative border-t border-ink-700/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-xs text-mist-700 sm:px-6">
          <span>© {new Date().getFullYear()} HackAtlas — hackatlas.me</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-phosphor-400" />
            Educational &amp; authorized use only.
          </span>
        </div>
      </div>
    </footer>
  );
}
