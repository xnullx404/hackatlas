import { createClient } from "./supabase/server";
import type { Role } from "./types";

/**
 * Server-side admin check for admin pages (defense in depth — middleware
 * enforces the same rule, and RLS is the final backstop). Being logged in
 * is NOT enough: the profile role must be 'admin'.
 *
 * Returns true in demo mode, where admin pages render the setup notice
 * instead of real data.
 */
export async function isAdminServer(): Promise<boolean> {
  const supabase = await createClient();
  if (!supabase) return true; // demo mode
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return (profile?.role as Role | undefined) === "admin";
}
