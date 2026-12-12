import Link from "next/link";
import AuthNav from "@/components/AuthNav";

const NAV = [
  { href: "/tools", label: "Tools", className: "" },
  { href: "/categories", label: "Categories", className: "hidden sm:block" },
  { href: "/submit", label: "Submit", className: "hidden md:block" },
  { href: "/about", label: "About", className: "hidden lg:block" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/70 bg-ink-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-phosphor-500/40 bg-ink-850 font-mono text-lg font-bold text-phosphor-400 transition group-hover:shadow-glow">
            ⌖
          </span>
          <span className="font-mono text-lg font-bold tracking-tight">
            hack<span className="text-phosphor-400">atlas</span>
            <span className="ml-1 hidden text-xs font-normal text-mist-500 sm:inline">
              .me
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-2.5 py-2 font-mono text-[13px] text-mist-300 transition hover:bg-ink-800 hover:text-phosphor-300 sm:px-3.5 ${item.className}`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/submit"
            className="ml-1 hidden rounded-lg bg-phosphor-500 px-4 py-2 font-mono text-[13px] font-semibold text-ink-950 transition hover:bg-phosphor-400 xl:inline-block"
          >
            + Add tool
          </Link>
          <AuthNav />
        </nav>
      </div>
    </header>
  );
}
