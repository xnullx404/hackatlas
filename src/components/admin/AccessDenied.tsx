import Link from "next/link";

export default function AccessDenied() {
  return (
    <div className="rounded-xl border border-red-500/40 bg-red-500/5 px-6 py-8">
      <p className="font-mono text-lg font-bold text-red-300">
        ⛔ Admin access required
      </p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist-300">
        You are logged in, but this account does not have the{" "}
        <code className="font-mono text-phosphor-300">admin</code> role, so
        the admin panel is off-limits. If you are the site owner, run the
        make-me-admin update from{" "}
        <code className="font-mono text-phosphor-300">
          supabase/migration-users.sql
        </code>{" "}
        with your email, then log in again.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/bookmarks" className="btn-ghost">
          My bookmarks
        </Link>
        <Link href="/" className="btn-ghost">
          Back to the atlas
        </Link>
      </div>
    </div>
  );
}
