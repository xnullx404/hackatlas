import AccessDenied from "@/components/admin/AccessDenied";
import DemoNotice from "@/components/admin/DemoNotice";
import { isAdminServer } from "@/lib/auth-server";
import SubmissionsReview from "@/components/admin/SubmissionsReview";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function AdminSubmissionsPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  if (!(await isAdminServer())) return <AccessDenied />;
  return <SubmissionsReview />;
}
