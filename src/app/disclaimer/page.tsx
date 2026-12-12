import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "HackAtlas lists dual-use security tools for educational and authorized testing purposes only. Read the ground rules before using any tool.",
};

const SECTIONS: [string, string][] = [
  [
    "Educational purpose",
    "HackAtlas is an educational directory. It indexes publicly available, open-source security tools and links to their official GitHub repositories. HackAtlas does not host, distribute, or modify any tool listed here.",
  ],
  [
    "Authorized use only",
    "The tools catalogued on this site are dual-use: the same scanner that audits your own network can be misused against someone else's. You may only use these tools on systems you own, in isolated lab environments, in Capture The Flag (CTF) competitions, or within the explicit scope of a written authorization (for example, a penetration-testing engagement or a bug bounty program's rules).",
  ],
  [
    "Your responsibility",
    "Unauthorized access to computer systems is a criminal offense in most jurisdictions. You are solely responsible for how you use any tool you discover through this site, and for complying with all applicable laws and the terms of any platform you interact with.",
  ],
  [
    "No warranty",
    "Tool descriptions, star counts, install commands, and usage examples are provided as-is for learning purposes and may become outdated as projects evolve. Always read a tool's official documentation before running it, and test in a lab first.",
  ],
  [
    "Third-party content",
    "All tool names, logos, and repositories belong to their respective owners. Listing a tool on HackAtlas is not an endorsement by its authors, and no affiliation is implied.",
  ],
];

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber2-400">
        ⚠ read before you run anything
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Disclaimer
      </h1>
      <div className="mt-10 space-y-8">
        {SECTIONS.map(([title, body]) => (
          <section key={title}>
            <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-phosphor-400">
              {title}
            </h2>
            <p className="mt-2.5 leading-relaxed text-mist-300">{body}</p>
          </section>
        ))}
      </div>
      <div className="mt-12 rounded-xl border border-phosphor-500/30 bg-ink-850 px-5 py-4 font-mono text-sm leading-relaxed text-mist-300">
        <span className="text-phosphor-300">$</span> the line is
        authorization. stay on the right side of it, and happy hacking.
      </div>
    </div>
  );
}
