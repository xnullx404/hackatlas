import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth/AuthForms";
import AuthShell from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free HackAtlas account to bookmark tools and track your submissions.",
  robots: { index: false, follow: false },
};

export default function SignupPage() {
  return (
    <AuthShell prompt="$ useradd hacker" title="Create your account">
      <Suspense>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
