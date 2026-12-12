import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-ink-700/70 bg-ink-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-mono text-lg font-bold">
            hack<span className="text-phosphor-400">atlas</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-mist-500">
            A curated atlas of open-source ethical hacking tools from GitHub —
            mapped by category, rated by difficulty, ready to install.
          </p>
          <p className="mt-4 font-mono text-xs text-mist-700">
            $ whoami → a cybersecurity student, building in public
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist-500">
            Explore
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-mist-300 hover:text-phosphor-300" href="/tools">All tools</Link></li>
            <li><Link className="text-mist-300 hover:text-phosphor-300" href="/categories">Categories</Link></li>
            <li><Link className="text-mist-300 hover:text-phosphor-300" href="/submit">Submit a tool</Link></li>
            <li><Link className="text-mist-300 hover:text-phosphor-300" href="/about">About</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist-500">
            Ground rules
          </p>
          <p className="mt-4 text-sm leading-relaxed text-mist-500">
            Every tool listed here is dual-use. Use them only on systems you
            own or have explicit written permission to test. Labs, CTFs, and
            authorized engagements only.
          </p>
          <Link
            href="/disclaimer"
            className="mt-3 inline-block font-mono text-[13px] text-amber2-400 hover:text-amber2-500"
          >
            Read the disclaimer →
          </Link>
        </div>
      </div>
      <div className="border-t border-ink-700/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-xs text-mist-700 sm:px-6">
          <span>© {new Date().getFullYear()} HackAtlas — hackatlas.me</span>
          <span>Educational &amp; authorized use only.</span>
        </div>
      </div>
    </footer>
  );
}
