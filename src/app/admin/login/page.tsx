"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import DemoNotice from "@/components/admin/DemoNotice";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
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
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setBusy(false);
    if (authError) {
      setError(authError.message);
    } else {
      router.push("/admin");
      router.refresh();
    }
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
      <p className="mt-5 font-mono text-xs leading-relaxed text-mist-700">
        // single-admin site. create the admin user in
        <br />
        // Supabase → Authentication → Users.
      </p>
    </div>
  );
}
