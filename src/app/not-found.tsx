import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-6xl font-extrabold text-phosphor-400">404</p>
      <h1 className="mt-4 text-2xl font-bold">Uncharted territory</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-mist-300">
        This corner of the atlas is blank. The page may have moved, or the
        tool you are looking for has not been mapped yet.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Back to the map</Link>
        <Link href="/tools" className="btn-ghost">Browse tools</Link>
      </div>
    </div>
  );
}
