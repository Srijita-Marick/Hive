import { createSupabaseServer } from "@/lib/supabase/server";
import { ROLES } from "@/lib/constants";

export async function getAuthenticatedUser(selectFields = "group_id") {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select(selectFields)
    .eq("id", user.id)
    .single();

  return { user, profile, supabase };
}

export async function requireGroupMember(selectFields = "group_id") {
  const result = await getAuthenticatedUser(selectFields);
  if (result.error) return result;
  if (!result.profile?.group_id) return { error: "Not in a group" };
  return result;
}

export async function requireAdmin() {
  const result = await requireGroupMember();
  if (result.error) return result;

  const { supabase, user, profile } = result;

  const { data: member } = await supabase
    .from("group_members")
    .select("role")
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id)
    .single();

  if (member?.role !== ROLES.ADMIN) return { error: "Not authorized" };
  return result;
}
