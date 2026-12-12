import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getTools } from "@/lib/data";

export const metadata: Metadata = {
  title: "About",
  description:
    "HackAtlas is a curated directory of open-source ethical hacking tools from GitHub, built by a cybersecurity student for students, bug hunters, and defenders everywhere.",
};

export default async function AboutPage() {
  const [tools, categories] = await Promise.all([getTools(), getCategories()]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        $ cat about.txt
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        About HackAtlas
      </h1>

      <div className="mt-8 space-y-5 leading-relaxed text-mist-300">
        <p>
          Every security student hits the same wall: thousands of open-source
          hacking tools scattered across GitHub, with no map of what does
          what, what is still maintained, or where a beginner should even
          start.
        </p>
        <p>
          <strong className="text-mist-100">HackAtlas is that map.</strong>{" "}
          A curated directory of open-source ethical hacking tools —{" "}
          {tools.length} tools across {categories.length} categories, from
          recon and OSINT to blue-team defense. Every entry tells you what the
          tool does in plain words, how hard it is to learn, how to install
          it, and shows a real usage example, with a direct link to the
          official GitHub repository.
        </p>
        <p>
          The site is built and maintained by a cybersecurity student who got
          tired of bookmarking random GitHub repos at 2 AM. It doubles as a
          learning project: Next.js, Supabase, and a lot of reading other
          people&apos;s READMEs.
        </p>
        <h2 className="pt-4 font-mono text-sm font-bold uppercase tracking-[0.2em] text-phosphor-400">
          How tools get listed
        </h2>
        <p>
          Tools are curated by hand: open source, actively maintained (or
          historically essential), and genuinely useful for learning or
          authorized testing. Anyone can{" "}
          <Link href="/submit" className="text-phosphor-300 underline">
            submit a tool
          </Link>{" "}
          — submissions are reviewed before they appear on the map.
        </p>
        <h2 className="pt-4 font-mono text-sm font-bold uppercase tracking-[0.2em] text-phosphor-400">
          The ground rule
        </h2>
        <p>
          Everything here is dual-use knowledge. HackAtlas exists for
          education, CTFs, labs, and authorized security testing. If you
          don&apos;t own it and don&apos;t have written permission, don&apos;t
          test it. Read the full{" "}
          <Link href="/disclaimer" className="text-amber2-400 underline">
            disclaimer
          </Link>
          .
        </p>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/tools" className="btn-primary">
          Explore the atlas →
        </Link>
        <Link href="/submit" className="btn-ghost">
          Submit a tool
        </Link>
      </div>
    </div>
  );
}
