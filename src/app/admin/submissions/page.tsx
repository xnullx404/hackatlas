import DemoNotice from "@/components/admin/DemoNotice";
import SubmissionsReview from "@/components/admin/SubmissionsReview";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminSubmissionsPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  return <SubmissionsReview />;
}
