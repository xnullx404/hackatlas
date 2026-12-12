"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { BookmarkIcon } from "@/components/icons";

const navLink =
  "rounded-lg px-2.5 py-2 font-mono text-[13px] text-mist-300 transition hover:bg-ink-800/80 hover:text-phosphor-300 sm:px-3.5";

/** Header auth state: Login/Sign up when logged out, account links when in. */
export default function AuthNav() {
  const router = useRouter();
  const { configured, loading, user, isAdmin, signOut } = useAuth();

  if (!configured) return null;

  if (loading) {
    // Reserve roughly the same space to avoid header layout shift.
    return <span className="w-24 sm:w-32" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <>
        <Link href="/login" className={navLink}>
          Log in
        </Link>
        <Link
          href="/signup"
          className="ml-1 rounded-xl border border-phosphor-500/50 bg-phosphor-500/5 px-3.5 py-2 font-mono text-[13px] font-semibold text-phosphor-300 transition duration-200 hover:-translate-y-px hover:bg-phosphor-500/15 hover:shadow-glow"
        >
          Sign up
        </Link>
      </>
    );
  }

  const email = user.email ?? "";
  const initial = email.charAt(0).toUpperCase() || "?";

  async function onSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <Link href="/bookmarks" className={navLink}>
        <BookmarkIcon className="inline h-3.5 w-3.5 align-[-2px]" />
        <span className="ml-1.5 hidden sm:inline">Bookmarks</span>
      </Link>
      {isAdmin && (
        <Link href="/admin" className={navLink}>
          Admin
        </Link>
      )}
      <span
        className="ml-1 flex items-center gap-2"
        title={email}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-phosphor-500/40 bg-gradient-to-b from-ink-800 to-ink-900 font-mono text-[13px] font-bold text-phosphor-300 shadow-glow-sm">
          {initial}
        </span>
        <span className="hidden max-w-36 truncate font-mono text-[13px] text-mist-300 lg:inline">
          {email}
        </span>
      </span>
      <button type="button" onClick={onSignOut} className={navLink}>
        Log out
      </button>
    </>
  );
}
