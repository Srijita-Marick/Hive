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

  const { data: members } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("group_id", profile.group_id);

  const { data: sections } = await supabase
    .from("agreement_sections")
    .select("*")
    .eq("group_id", profile.group_id)
    .order("position", { ascending: true });

  const { data: rules } = await supabase
    .from("agreement_rules")
    .select("*")
    .eq("group_id", profile.group_id)
    .order("created_at", { ascending: true });

  const { data: deleteRequests } = await supabase
    .from("agreement_rule_delete_requests")
    .select("id, rule_id, requested_by")
    .in(
      "rule_id",
      (rules ?? []).map((r) => r.id)
    );

  const { data: signatures } = await supabase
    .from("agreement_signatures")
    .select("user_id, legal_name, signed_at")
    .eq("group_id", profile.group_id);

  const lastRuleAdded = rules?.length
    ? Math.max(...rules.map((r) => new Date(r.created_at).getTime()))
    : null;
  // Per-user check: does THIS user need to re-sign?
  const mySignature = signatures?.find((s) => s.user_id === user.id);
  const mySignedAt = mySignature ? new Date(mySignature.signed_at).getTime() : null;
  const needsResign =
    lastRuleAdded !== null &&
    (mySignedAt === null || lastRuleAdded > mySignedAt);

  return {
    groupId: profile.group_id,
    currentUserId: user.id,
    memberCount: members?.length ?? 0,
    members: members ?? [],
    sections: sections ?? [],
    rules: rules ?? [],
    deleteRequests: deleteRequests ?? [],
    signatures: signatures ?? [],
    needsResign,
  };
}

// Sections

export async function addSection(groupId, label) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };
  if (!label?.trim()) return { error: "Section name cannot be empty" };

  const { data: existing } = await supabase
    .from("agreement_sections")
    .select("position")
    .eq("group_id", groupId)
    .order("position", { ascending: false })
    .limit(1);

  const nextPosition =
    existing?.[0]?.position != null ? existing[0].position + 1 : 0;

  const { error } = await supabase.from("agreement_sections").insert({
    group_id: groupId,
    label: label.trim(),
    position: nextPosition,
  });

  if (error) return { error: error.message };

  revalidatePath("/agreement");
  return { success: true };
}

export async function requestSectionDeletion(sectionId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("agreement_sections")
    .update({
      pending_deletion: true,
      deletion_requested_by: user.id,
      deletion_votes: JSON.stringify([{ user_id: user.id, vote: "approve" }]),
    })
    .eq("id", sectionId);

  if (error) return { error: error.message };

  revalidatePath("/agreement");
  return { success: true };
}

export async function voteSectionDeletion(sectionId, vote) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: section } = await supabase
    .from("agreement_sections")
    .select("*, group_id")
    .eq("id", sectionId)
    .single();

  if (!section) return { error: "Section not found" };

  const { data: members } = await supabase
    .from("profiles")
    .select("id")
    .eq("group_id", section.group_id);

  const memberCount = members?.length ?? 1;
  const currentVotes = Array.isArray(section.deletion_votes)
    ? section.deletion_votes
    : JSON.parse(section.deletion_votes || "[]");

  const updatedVotes = [
    ...currentVotes.filter((v) => v.user_id !== user.id),
    { user_id: user.id, vote },
  ];

  const approveCount = updatedVotes.filter((v) => v.vote === "approve").length;
  const rejectCount = updatedVotes.filter((v) => v.vote === "reject").length;
  const majority = Math.floor(memberCount / 2) + 1;

  // Ties go to rejection — section stays
  if (rejectCount > 0 && rejectCount >= approveCount) {
    await supabase
      .from("agreement_sections")
      .update({
        pending_deletion: false,
        deletion_requested_by: null,
        deletion_votes: JSON.stringify([]),
      })
      .eq("id", sectionId);

    revalidatePath("/agreement");
    return { success: true, result: "rejected" };
  }

  if (approveCount >= majority) {
    await supabase.from("agreement_rules").delete().eq("section", sectionId);
    await supabase.from("agreement_sections").delete().eq("id", sectionId);

    revalidatePath("/agreement");
    return { success: true, result: "deleted" };
  }

  await supabase
    .from("agreement_sections")
    .update({ deletion_votes: JSON.stringify(updatedVotes) })
    .eq("id", sectionId);

  revalidatePath("/agreement");
  return { success: true, result: "pending" };
}

export async function cancelSectionDeletion(sectionId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("agreement_sections")
    .update({
      pending_deletion: false,
      deletion_requested_by: null,
      deletion_votes: JSON.stringify([]),
    })
    .eq("id", sectionId);

  if (error) return { error: error.message };

  revalidatePath("/agreement");
  return { success: true };
}

// Rules

export async function addRule(groupId, sectionId, content) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };
  if (!content?.trim()) return { error: "Rule cannot be empty" };

  const { error } = await supabase.from("agreement_rules").insert({
    group_id: groupId,
    section: sectionId,
    content: content.trim(),
    created_by: user.id,
  });

  if (error) return { error: error.message };

  // Clear all signatures — agreement changed
  await supabase
    .from("agreement_signatures")
    .delete()
    .eq("group_id", groupId);

  revalidatePath("/agreement");
  return { success: true };
}

export async function deleteRule(ruleId, groupId) {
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

  // Clear all signatures — agreement changed
  await supabase
    .from("agreement_signatures")
    .delete()
    .eq("group_id", groupId);

  revalidatePath("/agreement");
  return { success: true };
}

// Rule delete requests (creator must approve)

export async function requestRuleDelete(ruleId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Check if this user is the creator — if so, delete directly
  const { data: rule } = await supabase
    .from("agreement_rules")
    .select("created_by, group_id")
    .eq("id", ruleId)
    .single();

  if (!rule) return { error: "Rule not found" };

  if (rule.created_by === user.id) {
    // Creator deletes directly
    return deleteRule(ruleId, rule.group_id);
  }

  // Otherwise create a delete request
  const { error } = await supabase
    .from("agreement_rule_delete_requests")
    .insert({ rule_id: ruleId, requested_by: user.id });

  if (error) return { error: error.message };

  revalidatePath("/agreement");
  return { success: true };
}

export async function voteRuleDelete(requestId, approved) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: request } = await supabase
    .from("agreement_rule_delete_requests")
    .select("rule_id")
    .eq("id", requestId)
    .single();

  if (!request) return { error: "Request not found" };

  const { data: rule } = await supabase
    .from("agreement_rules")
    .select("created_by, group_id")
    .eq("id", request.rule_id)
    .single();

  if (!rule) return { error: "Rule not found" };

  // Only the creator can approve/reject
  if (rule.created_by !== user.id) return { error: "Not authorized" };

  if (approved) {
    // Delete the rule and clear signatures
    await supabase.from("agreement_rules").delete().eq("id", request.rule_id);
    await supabase
      .from("agreement_signatures")
      .delete()
      .eq("group_id", rule.group_id);
  } else {
    // Just remove the request
    await supabase
      .from("agreement_rule_delete_requests")
      .delete()
      .eq("id", requestId);
  }

  revalidatePath("/agreement");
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

  revalidatePath("/agreement");
  return { success: true };
}