export default function DemoNotice() {
  return (
    <div className="rounded-xl border border-amber2-500/40 bg-amber2-500/5 px-6 py-8">
      <p className="font-mono text-lg font-bold text-amber2-400">
        ⚠ Connect Supabase to unlock the admin panel
      </p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist-300">
        The site is running in <strong>demo mode</strong> with the bundled
        seed catalog because no Supabase environment variables are set. The
        public site works fully, but login, editing, and submission review
        need a database.
      </p>
      <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-mist-300">
        <li>Create a free project at supabase.com</li>
        <li>Run <code className="font-mono text-phosphor-300">supabase/schema.sql</code>, then <code className="font-mono text-phosphor-300">supabase/migration-users.sql</code>, then <code className="font-mono text-phosphor-300">supabase/seed.sql</code> in the SQL editor</li>
        <li>Create your admin user under Authentication → Users, then run the make-me-admin update at the end of the migration with your email</li>
        <li>
          Set <code className="font-mono text-phosphor-300">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono text-phosphor-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          (locally in <code className="font-mono text-phosphor-300">.env.local</code>, on Vercel in project settings)
        </li>
        <li>Redeploy / restart — this notice disappears and login activates</li>
      </ol>
      <p className="mt-4 font-mono text-xs text-mist-500">
        Full walkthrough in the project README.
      </p>
    </div>
  );
}
