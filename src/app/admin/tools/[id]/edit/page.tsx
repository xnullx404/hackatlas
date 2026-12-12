import AccessDenied from "@/components/admin/AccessDenied";
import DemoNotice from "@/components/admin/DemoNotice";
import { isAdminServer } from "@/lib/auth-server";
import ToolForm from "@/components/admin/ToolForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function EditToolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!isSupabaseConfigured) return <DemoNotice />;
  if (!(await isAdminServer())) return <AccessDenied />;
  const { id } = await params;
  return <ToolForm toolId={id} />;
}
