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

// Rules

export async function addRule(groupId, section, content) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  if (!content?.trim()) return { error: "Rule cannot be empty" };

  const { error } = await supabase.from("agreement_rules").insert({
    group_id: groupId,
    section,
    content: content.trim(),
    created_by: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/roommate-agreement");
  return { success: true };
}

export async function updateRule(ruleId, content) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  if (!content?.trim()) return { error: "Rule cannot be empty" };

  const { error } = await supabase
    .from("agreement_rules")
    .update({ content: content.trim() })
    .eq("id", ruleId);

  if (error) return { error: error.message };

  revalidatePath("/roommate-agreement");
  return { success: true };
}

export async function deleteRule(ruleId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("agreement_rules")
    .delete()
    .eq("id", ruleId);

  if (error) return { error: error.message };

  revalidatePath("/roommate-agreement");
  return { success: true };
}

// Signatures

export async function signAgreement(groupId, legalName) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  if (!legalName?.trim()) return { error: "Please enter your full legal name" };

  const { error } = await supabase.from("agreement_signatures").upsert(
    {
      group_id: groupId,
      user_id: user.id,
      legal_name: legalName.trim(),
      signed_at: new Date().toISOString(),
    },
    { onConflict: "group_id,user_id" }
  );

  if (error) return { error: error.message };

  revalidatePath("/roommate-agreement");
  return { success: true };
}

export async function removeSignature(groupId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("agreement_signatures")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/roommate-agreement");
  return { success: true };
}