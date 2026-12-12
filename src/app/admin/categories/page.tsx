import CategoriesManager from "@/components/admin/CategoriesManager";
import AccessDenied from "@/components/admin/AccessDenied";
import DemoNotice from "@/components/admin/DemoNotice";
import { isAdminServer } from "@/lib/auth-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function AdminCategoriesPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  if (!(await isAdminServer())) return <AccessDenied />;
  return <CategoriesManager />;
}
