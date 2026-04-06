"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase/server";

// Read

export async function getAgreementData() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id, full_name")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  // Fetch group members for the Tenants section + signatures
  const { data: members } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("group_id", profile.group_id);

  // Fetch agreement rules
  const { data: rules } = await supabase
    .from("agreement_rules")
    .select("*")
    .eq("group_id", profile.group_id)
    .order("created_at", { ascending: true });

  // Fetch signatures
  const { data: signatures } = await supabase
    .from("agreement_signatures")
    .select("user_id, legal_name, signed_at")
    .eq("group_id", profile.group_id);

  return {
    groupId: profile.group_id,
    currentUserId: user.id,
    members: members ?? [],
    rules: rules ?? [],
    signatures: signatures ?? [],
  };
}

