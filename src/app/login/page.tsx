import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/AuthForms";
import AuthShell from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to HackAtlas to bookmark tools and track your submissions.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <AuthShell prompt="$ ssh hackatlas" title="Welcome back">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
