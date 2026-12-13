"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthError, AuthSuccess } from "@/components/auth/AuthShell";
import { useAuth } from "@/components/AuthProvider";
import { safeNextPath } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/client";

const linkClass =
  "font-mono text-[13px] text-phosphor-300 underline-offset-4 transition hover:text-phosphor-400 hover:underline";
const mutedClass = "font-mono text-[13px] text-mist-500";

function friendlyAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) {
    return "Invalid email or password. Check both and try again.";
  }
  if (/email not confirmed/i.test(message)) {
    return "Your email is not confirmed yet — open the confirmation link we sent you, then log in.";
  }
  if (/user already registered/i.test(message)) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (/password should be at least/i.test(message)) {
    return "Password is too short — use at least 6 characters (longer is better).";
  }
  if (/rate limit|too many/i.test(message)) {
    return "Too many attempts — wait a minute and try again.";
  }
  return message;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const { user, loading } = useAuth();
  const [error, setError] = useState(
    searchParams.get("error") === "auth-callback"
      ? "That email link is invalid or has expired. Log in, or request a fresh link below."
      : "",
  );
  const [busy, setBusy] = useState(false);

  // Already logged in? No reason to sit on the login page.
  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, next, router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    setBusy(false);
    if (authError) {
      setError(friendlyAuthError(authError.message));
    } else {
      router.push(next);
      router.refresh();
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
        </div>
        <AuthError message={error} />
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Authenticating…" : "Log in →"}
        </button>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <Link href="/forgot-password" className={linkClass}>
          Forgot password?
        </Link>
        <span className={mutedClass}>
          New here?{" "}
          <Link href={`/signup?next=${encodeURIComponent(next)}`} className={linkClass}>
            Create account
          </Link>
        </span>
      </div>
    </>
  );
}

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);
    if (authError) {
      setError(friendlyAuthError(authError.message));
    } else if (data.session) {
      // Email confirmation is off in Supabase — logged in immediately.
      router.push(next);
      router.refresh();
    } else {
      // Email confirmation is on — they must click the link we sent.
      setSentTo(email);
    }
  }

  if (sentTo) {
    return (
      <div className="space-y-4">
        <AuthSuccess
          message={`✓ Almost there — we sent a confirmation link to ${sentTo}. Open it to activate your account, then log in.`}
        />
        <p className={mutedClass}>
          No email after a few minutes? Check spam, or{" "}
          <Link href="/login" className={linkClass}>go to login</Link>.
        </p>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={10} className="input" autoComplete="new-password" placeholder="At least 10 characters" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" required minLength={10} className="input" autoComplete="new-password" />
        </div>
        <AuthError message={error} />
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Creating account…" : "Create account →"}
        </button>
      </form>
      <p className="mt-5 font-mono text-xs leading-relaxed text-mist-700">
        // free forever. bookmark tools, track your submissions.
      </p>
      <p className={`mt-4 ${mutedClass}`}>
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className={linkClass}>
          Log in
        </Link>
      </p>
    </>
  );
}

export function ForgotPasswordForm() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const { error: authError } = await supabase.auth.resetPasswordForEmail(
      String(form.get("email") ?? "").trim(),
      {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
      },
    );
    setBusy(false);
    if (authError) {
      setError(friendlyAuthError(authError.message));
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <AuthSuccess message="✓ If an account exists for that email, a password-reset link is on its way. Open it to choose a new password." />
        <Link href="/login" className={linkClass}>← Back to login</Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 text-sm leading-relaxed text-mist-300">
        Enter your account email and we will send you a link to set a new
        password.
      </p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" placeholder="you@example.com" />
        </div>
        <AuthError message={error} />
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Sending…" : "Send reset link →"}
        </button>
      </form>
      <p className={`mt-5 ${mutedClass}`}>
        Remembered it?{" "}
        <Link href="/login" className={linkClass}>Log in</Link>
      </p>
    </>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: authError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (authError) {
      setError(friendlyAuthError(authError.message));
    } else {
      setDone(true);
      setTimeout(() => {
        router.push("/bookmarks");
        router.refresh();
      }, 1200);
    }
  }

  if (done) {
    return <AuthSuccess message="✓ Password updated. Taking you to your bookmarks…" />;
  }

  if (!loading && !user) {
    return (
      <div className="space-y-4">
        <AuthError message="This reset link is invalid or has expired, or you are not logged in." />
        <Link href="/forgot-password" className={linkClass}>
          Request a fresh reset link →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="password">New password</label>
        <input id="password" name="password" type="password" required minLength={10} className="input" autoComplete="new-password" placeholder="At least 10 characters" />
      </div>
      <div>
        <label className="label" htmlFor="confirm">Confirm new password</label>
        <input id="confirm" name="confirm" type="password" required minLength={10} className="input" autoComplete="new-password" />
      </div>
      <AuthError message={error} />
      <button type="submit" disabled={busy || loading} className="btn-primary w-full">
        {busy ? "Updating…" : "Set new password →"}
      </button>
    </form>
  );
}
