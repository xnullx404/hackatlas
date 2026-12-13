"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AuthNav from "@/components/AuthNav";
import { CrosshairIcon } from "@/components/icons";

/** Primary platform navigation — all seven destinations, one click on desktop. */
const NAV = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "Explore Tools" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/tool-graph", label: "Tool Graph" },
  { href: "/missions", label: "Missions" },
  { href: "/compare", label: "Compare" },
  { href: "/academy", label: "Academy" },
];

/** Secondary destinations, shown in the mobile panel and footer. */
const SECONDARY = [
  { href: "/categories", label: "Categories" },
  { href: "/missions/learn", label: "Learn Missions" },
  { href: "/bookmarks", label: "My Bookmarks" },
  { href: "/about", label: "About" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  // /missions/learn belongs to Missions; /tools/[slug] belongs to Explore Tools.
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClass(active: boolean): string {
  return [
    "relative whitespace-nowrap rounded-lg px-2.5 py-2 font-mono text-[13px] transition 2xl:px-3.5",
    "after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:bg-phosphor-400 after:transition-transform after:duration-300",
    active
      ? "bg-ink-800/80 text-phosphor-300 after:scale-x-100"
      : "text-mist-300 after:scale-x-0 hover:bg-ink-800/80 hover:text-phosphor-300 hover:after:scale-x-100",
  ].join(" ");
}

export default function Header() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  // Close the mobile panel on navigation and on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/60 bg-ink-950/70 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      {/* phosphor hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-phosphor-500/40 to-transparent"
      />
      <div className="relative mx-auto flex h-16 max-w-shell items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="HackAtlas — home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-phosphor-500/40 bg-gradient-to-b from-ink-800 to-ink-900 text-phosphor-400 shadow-inset transition duration-300 group-hover:rotate-45 group-hover:shadow-glow">
            <CrosshairIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            hack<span className="text-gradient">atlas</span>
            <span className="ml-1 hidden font-mono text-xs font-normal text-mist-500 min-[420px]:inline">
              .me
            </span>
          </span>
        </Link>

        {/* Desktop nav (xl+): every destination inline */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 xl:flex 2xl:gap-1"
        >
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={navLinkClass(active)}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/submit"
            aria-current={isActive(pathname, "/submit") ? "page" : undefined}
            className="ml-1 hidden whitespace-nowrap rounded-xl bg-gradient-to-b from-phosphor-400 to-phosphor-600 px-4 py-2 font-mono text-[13px] font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(23,224,110,0.7)] transition duration-200 hover:-translate-y-px hover:shadow-glow 2xl:inline-block"
          >
            + Add tool
          </Link>
          <span
            aria-hidden="true"
            className="mx-1.5 hidden h-6 w-px bg-ink-700/80 2xl:block"
          />
          <AuthNav />
        </nav>

        {/* Compact bar (< xl): auth stays reachable, links move to the panel */}
        <div className="flex items-center gap-1 xl:hidden">
          {/* On phones auth moves into the panel to keep the bar uncrowded */}
          <span className="hidden items-center gap-1 sm:flex">
            <AuthNav />
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="ml-1 flex h-10 w-10 items-center justify-center rounded-xl border border-ink-600/80 bg-ink-850/70 text-mist-100 transition hover:border-phosphor-500/60 hover:text-phosphor-300"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              aria-hidden="true"
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile / tablet panel */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Primary"
          className="animate-fade-in relative border-t border-ink-700/60 bg-ink-950/95 backdrop-blur-xl xl:hidden"
        >
          <div className="mx-auto max-w-shell px-4 py-4 sm:px-6">
            <ul className="grid gap-1 sm:grid-cols-2">
              {NAV.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 font-mono text-sm transition ${
                        active
                          ? "border-phosphor-500/50 bg-phosphor-500/10 text-phosphor-300"
                          : "border-ink-700/70 bg-ink-850/60 text-mist-200 hover:border-phosphor-500/40 hover:text-phosphor-300"
                      }`}
                    >
                      <span className="text-[11px] text-mist-500">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/submit"
                  aria-current={
                    isActive(pathname, "/submit") ? "page" : undefined
                  }
                  className="flex items-center gap-3 rounded-xl bg-gradient-to-b from-phosphor-400 to-phosphor-600 px-4 py-3 font-mono text-sm font-semibold text-ink-950 transition hover:shadow-glow"
                >
                  <span className="text-[11px] opacity-70">08</span>
                  + Add tool
                </Link>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-ink-700/60 pt-4 sm:hidden">
              <AuthNav />
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-700/60 pt-4">
              {SECONDARY.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`font-mono text-[13px] transition hover:text-phosphor-300 ${
                        active ? "text-phosphor-300" : "text-mist-400"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      )}
    </header>
  );
}
