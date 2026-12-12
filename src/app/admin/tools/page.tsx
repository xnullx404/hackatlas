import DemoNotice from "@/components/admin/DemoNotice";
import ToolsTable from "@/components/admin/ToolsTable";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminToolsPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  return <ToolsTable />;
}
