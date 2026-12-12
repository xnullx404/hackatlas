import type { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-phosphor-400">
        $ sudo hackatlas-admin
      </p>
      <h1 className="mb-8 mt-2 text-3xl font-extrabold tracking-tight">
        Admin panel
      </h1>
      <AdminNav demo={!isSupabaseConfigured} />
      {children}
    </div>
  );
}
