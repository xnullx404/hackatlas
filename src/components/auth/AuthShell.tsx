import Link from "next/link";
import { ArrowRightIcon, WarningIcon } from "@/components/icons";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export function DemoAuthNotice() {
  return (
    <div className="rounded-2xl border border-amber2-500/40 bg-gradient-to-b from-amber2-500/10 to-amber2-500/5 px-6 py-8">
      <p className="flex items-center gap-2 font-display text-lg font-bold text-amber2-400">
        <WarningIcon className="h-5 w-5" />
        Accounts are not connected yet
      </p>
      <p className="mt-3 text-sm leading-relaxed text-mist-300">
        The site is running in <strong>demo mode</strong> without Supabase
        environment variables, so sign-up and login are unavailable. The
        catalog works fully — see the project README to connect Supabase and
        enable accounts.
      </p>
      <Link href="/tools" className="btn-ghost mt-5">
        Browse tools <ArrowRightIcon className="h-4 w-4" />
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
    <div className="relative mx-auto max-w-md px-4 py-16 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full bg-phosphor-500/10 blur-3xl"
      />
      <p className="eyebrow animate-rise relative">{prompt}</p>
      <h1 className="heading animate-rise relative mt-2 text-4xl" style={{ animationDelay: "60ms" }}>
        {title}
      </h1>
      <div className="glass noise animate-rise relative mt-8 overflow-hidden rounded-3xl p-8" style={{ animationDelay: "140ms" }}>
        {isSupabaseConfigured ? children : <DemoAuthNotice />}
      </div>
    </div>
  );
}

export function AuthError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="animate-rise rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] leading-relaxed text-red-300">
      {message}
    </p>
  );
}

export function AuthSuccess({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="animate-rise rounded-xl border border-phosphor-500/40 bg-phosphor-500/10 px-4 py-3 font-mono text-[13px] leading-relaxed text-phosphor-300">
      {message}
    </p>
  );
}
