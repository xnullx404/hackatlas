import Link from "next/link";
import { ArrowRightIcon, CompassIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="relative mx-auto max-w-3xl overflow-hidden px-4 py-28 text-center sm:px-6">
      <div
        aria-hidden="true"
        className="bg-topo pointer-events-none absolute inset-0"
      />
      <div className="relative">
        <CompassIcon className="mx-auto h-14 w-14 animate-spin-slow text-phosphor-500/70" />
        <p className="text-gradient mt-6 font-display text-8xl font-bold tracking-tight">
          404
        </p>
        <h1 className="heading mt-4 text-3xl">Uncharted territory</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-mist-300">
          This corner of the atlas is blank. The page may have moved, or the
          tool you are looking for has not been mapped yet.
        </p>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.24em] text-mist-700">
          coordinates unknown · signal lost
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Back to the map
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link href="/tools" className="btn-ghost">
            Browse tools
          </Link>
        </div>
      </div>
    </div>
  );
}
