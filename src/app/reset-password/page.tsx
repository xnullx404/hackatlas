import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/AuthForms";
import AuthShell from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell prompt="$ passwd" title="Set a new password">
      <ResetPasswordForm />
    </AuthShell>
  );
}
