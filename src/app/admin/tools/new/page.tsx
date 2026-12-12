import DemoNotice from "@/components/admin/DemoNotice";
import ToolForm from "@/components/admin/ToolForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function NewToolPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  return <ToolForm />;
}
