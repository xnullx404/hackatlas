import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export function DemoAuthNotice() {
  return (
    <div className="rounded-xl border border-amber2-500/40 bg-amber2-500/5 px-6 py-8">
      <p className="font-mono text-lg font-bold text-amber2-400">
        ⚠ Accounts are not connected yet
      </p>
      <p className="mt-3 text-sm leading-relaxed text-mist-300">
        The site is running in <strong>demo mode</strong> without Supabase
        environment variables, so sign-up and login are unavailable. The
        catalog works fully — see the project README to connect Supabase and
        enable accounts.
      </p>
      <Link href="/tools" className="btn-ghost mt-5">
        Browse tools →
      </Link>
    </div>
  );
}

export default function AuthShell({
  prompt,
  title,
  children,
}: {
  prompt: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        {prompt}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
      <div className="mt-8 rounded-xl border border-ink-700 bg-ink-850 p-8 shadow-card">
        {isSupabaseConfigured ? children : <DemoAuthNotice />}
      </div>
    </div>
  );
}

export function AuthError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] leading-relaxed text-red-300">
      {message}
    </p>
  );
}

export function AuthSuccess({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-phosphor-500/40 bg-phosphor-500/10 px-4 py-3 font-mono text-[13px] leading-relaxed text-phosphor-300">
      {message}
    </p>
  );
}
