"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import DemoNotice from "@/components/admin/DemoNotice";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, role, loading } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isSupabaseConfigured) return <DemoNotice />;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    if (!supabase) return;
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    if (authError || !data.user) {
      setBusy(false);
      setError(authError?.message ?? "Login failed. Try again.");
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();
    setBusy(false);
    if (profile?.role !== "admin") {
      setError(
        "This account is logged in but does not have the admin role. " +
          "Regular accounts manage bookmarks, not the catalog.",
      );
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-ink-700 bg-ink-850 p-8 shadow-card">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        restricted area
      </p>
      <h2 className="mt-2 text-xl font-bold">Admin login</h2>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
        </div>
        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-[13px] text-red-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Authenticating…" : "Log in →"}
        </button>
      </form>
      {!loading && user && role !== "admin" && (
        <p className="mt-5 rounded-lg border border-amber2-500/40 bg-amber2-500/10 px-4 py-3 font-mono text-[13px] leading-relaxed text-amber2-400">
          You are logged in as {user.email}, but this account is not an
          admin.{" "}
          <Link href="/bookmarks" className="underline underline-offset-4">
            Go to your bookmarks →
          </Link>
        </p>
      )}
      <p className="mt-5 font-mono text-xs leading-relaxed text-mist-700">
        // admin role required. the owner grants it via
        <br />
        // supabase/migration-users.sql — never from the app.
      </p>
    </div>
  );
}
