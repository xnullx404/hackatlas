import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import AuthShell from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell prompt="$ passwd --reset" title="Forgot your password?">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
