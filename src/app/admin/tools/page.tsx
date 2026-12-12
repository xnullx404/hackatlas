import AccessDenied from "@/components/admin/AccessDenied";
import DemoNotice from "@/components/admin/DemoNotice";
import { isAdminServer } from "@/lib/auth-server";
import ToolsTable from "@/components/admin/ToolsTable";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function AdminToolsPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  if (!(await isAdminServer())) return <AccessDenied />;
  return <ToolsTable />;
}
