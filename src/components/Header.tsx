import Link from "next/link";
import AuthNav from "@/components/AuthNav";
import { CrosshairIcon } from "@/components/icons";

const NAV = [
  { href: "/missions", label: "Missions", className: "" },
  { href: "/tools", label: "Tools", className: "" },
  { href: "/compare", label: "Compare", className: "hidden sm:block" },
  { href: "/categories", label: "Categories", className: "hidden md:block" },
  { href: "/submit", label: "Submit", className: "hidden md:block" },
  { href: "/about", label: "About", className: "hidden lg:block" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/60 bg-ink-950/70 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      {/* phosphor hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-phosphor-500/40 to-transparent"
      />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-phosphor-500/40 bg-gradient-to-b from-ink-800 to-ink-900 text-phosphor-400 shadow-[inset_0_1px_0_rgba(234,246,239,0.08)] transition duration-300 group-hover:rotate-45 group-hover:shadow-glow">
            <CrosshairIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            hack<span className="text-gradient">atlas</span>
            <span className="ml-1 hidden font-mono text-xs font-normal text-mist-500 sm:inline">
              .me
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative rounded-lg px-2.5 py-2 font-mono text-[13px] text-mist-300 transition after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-phosphor-400 after:transition-transform after:duration-300 hover:bg-ink-800/80 hover:text-phosphor-300 hover:after:scale-x-100 sm:px-3.5 ${item.className}`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/submit"
            className="ml-1 hidden rounded-xl bg-gradient-to-b from-phosphor-400 to-phosphor-600 px-4 py-2 font-mono text-[13px] font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(23,224,110,0.7)] transition duration-200 hover:-translate-y-px hover:shadow-glow xl:inline-block"
          >
            + Add tool
          </Link>
          <AuthNav />
        </nav>
      </div>
    </header>
  );
}
