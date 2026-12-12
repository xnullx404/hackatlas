import DemoNotice from "@/components/admin/DemoNotice";
import ToolForm from "@/components/admin/ToolForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function EditToolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!isSupabaseConfigured) return <DemoNotice />;
  const { id } = await params;
  return <ToolForm toolId={id} />;
}
