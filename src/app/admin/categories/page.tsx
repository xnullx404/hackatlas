import CategoriesManager from "@/components/admin/CategoriesManager";
import DemoNotice from "@/components/admin/DemoNotice";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminCategoriesPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  return <CategoriesManager />;
}
