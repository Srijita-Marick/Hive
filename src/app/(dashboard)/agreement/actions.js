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

  const { data: signatures } = await supabase
    .from("agreement_signatures")
    .select("user_id, legal_name, signed_at")
    .eq("group_id", profile.group_id);

  // Pending section delete requests for this group
  const { data: sectionDeleteRequests } = await supabase
    .from("agreement_section_delete_requests")
    .select("id, section_id, requested_by, created_at")
    .eq("group_id", profile.group_id);

  // Votes for those requests
  const sectionRequestIds = (sectionDeleteRequests ?? []).map((r) => r.id);
  let sectionDeleteVotes = [];
  if (sectionRequestIds.length > 0) {
    const { data } = await supabase
      .from("agreement_section_delete_votes")
      .select("id, request_id, user_id, approved")
      .in("request_id", sectionRequestIds);
    sectionDeleteVotes = data ?? [];
  }

  // Pending rule delete requests for this group
  const { data: ruleDeleteRequests } = await supabase
    .from("agreement_rule_delete_requests")
    .select("id, rule_id, requested_by, created_at")
    .eq("group_id", profile.group_id);

  // Votes for those requests
  const ruleRequestIds = (ruleDeleteRequests ?? []).map((r) => r.id);
  let ruleDeleteVotes = [];
  if (ruleRequestIds.length > 0) {
    const { data } = await supabase
      .from("agreement_rule_delete_votes")
      .select("id, request_id, user_id, approved")
      .in("request_id", ruleRequestIds);
    ruleDeleteVotes = data ?? [];
  }

  return {
    groupId: profile.group_id,
    currentUserId: user.id,
    members: members ?? [],
    sections: sections ?? [],
    rules: rules ?? [],
    signatures: signatures ?? [],
    sectionDeleteRequests: sectionDeleteRequests ?? [],
    sectionDeleteVotes,
    ruleDeleteRequests: ruleDeleteRequests ?? [],
    ruleDeleteVotes,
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

/**
 * Request deletion of a section.
 * Creates a delete request and automatically casts an "approved" vote for
 * the requesting user. If the group has only one member the section is deleted
 * immediately (unanimous by definition).
 */
export async function requestSectionDelete(sectionId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Get the section and verify membership
  const { data: section } = await supabase
    .from("agreement_sections")
    .select("id, group_id")
    .eq("id", sectionId)
    .single();

  if (!section) return { error: "Section not found" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (profile?.group_id !== section.group_id)
    return { error: "Not authorized" };

  // Don't create a duplicate request
  const { data: existingRequest } = await supabase
    .from("agreement_section_delete_requests")
    .select("id")
    .eq("section_id", sectionId)
    .maybeSingle();

  let requestId = existingRequest?.id;

  if (!requestId) {
    const { data: newRequest, error: reqError } = await supabase
      .from("agreement_section_delete_requests")
      .insert({
        section_id: sectionId,
        group_id: section.group_id,
        requested_by: user.id,
      })
      .select("id")
      .single();

    if (reqError) return { error: reqError.message };
    requestId = newRequest.id;
  }

  // Cast requester's vote (avoid in case they already voted)
  await supabase.from("agreement_section_delete_votes").upsert(
    { request_id: requestId, user_id: user.id, approved: true },
    { onConflict: "request_id,user_id" }
  );

  // Check if unanimous approval
  const { data: members } = await supabase
    .from("profiles")
    .select("id")
    .eq("group_id", section.group_id);

  const memberIds = (members ?? []).map((m) => m.id);

  const { data: votes } = await supabase
    .from("agreement_section_delete_votes")
    .select("user_id, approved")
    .eq("request_id", requestId);

  const approvedIds = new Set(
    (votes ?? []).filter((v) => v.approved).map((v) => v.user_id)
  );
  const allApproved = memberIds.every((id) => approvedIds.has(id));

  if (allApproved) {
    // Delete all rules in section first, then the section itself
    await supabase.from("agreement_rules").delete().eq("section", sectionId);
    await supabase
      .from("agreement_sections")
      .delete()
      .eq("id", sectionId);
    // Cascade will clean up the request + votes
  }

  revalidatePath("/agreement");
  return { success: true, allApproved };
}

/**
 * Vote on a pending section delete request.
 */
export async function voteSectionDelete(requestId, approved) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Upsert the vote
  const { error: voteError } = await supabase
    .from("agreement_section_delete_votes")
    .upsert(
      { request_id: requestId, user_id: user.id, approved },
      { onConflict: "request_id,user_id" }
    );

  if (voteError) return { error: voteError.message };

  if (!approved) {
    // Any rejection cancels the request entirely
    await supabase
      .from("agreement_section_delete_requests")
      .delete()
      .eq("id", requestId);

    revalidatePath("/agreement");
    return { success: true, cancelled: true };
  }

  // Check if now unanimous
  const { data: request } = await supabase
    .from("agreement_section_delete_requests")
    .select("section_id, group_id")
    .eq("id", requestId)
    .single();

  if (!request) {
    revalidatePath("/agreement");
    return { success: true };
  }

  const { data: members } = await supabase
    .from("profiles")
    .select("id")
    .eq("group_id", request.group_id);

  const memberIds = (members ?? []).map((m) => m.id);

  const { data: votes } = await supabase
    .from("agreement_section_delete_votes")
    .select("user_id, approved")
    .eq("request_id", requestId);

  const approvedIds = new Set(
    (votes ?? []).filter((v) => v.approved).map((v) => v.user_id)
  );
  const allApproved = memberIds.every((id) => approvedIds.has(id));

  if (allApproved) {
    await supabase
      .from("agreement_rules")
      .delete()
      .eq("section", request.section_id);
    await supabase
      .from("agreement_sections")
      .delete()
      .eq("id", request.section_id);
  }

  revalidatePath("/agreement");
  return { success: true, allApproved };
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

  revalidatePath("/agreement");
  return { success: true };
}

/**
 * Request deletion of a rule.
 * Only the rule creator needs to approve — so if the requester IS the creator,
 * the rule is deleted immediately. Otherwise a pending request is created and
 * the creator must approve.
 */
export async function requestRuleDelete(ruleId) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: rule } = await supabase
    .from("agreement_rules")
    .select("id, group_id, created_by")
    .eq("id", ruleId)
    .single();

  if (!rule) return { error: "Rule not found" };

  // Verify the requesting user is in the group
  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (profile?.group_id !== rule.group_id) return { error: "Not authorized" };

  // If the requester is the creator, delete immediately
  if (rule.created_by === user.id) {
    const { error: delError } = await supabase
      .from("agreement_rules")
      .delete()
      .eq("id", ruleId);

    if (delError) return { error: delError.message };

    revalidatePath("/agreement");
    return { success: true, deletedImmediately: true };
  }

  // Otherwise create a pending request (if not already pending)
  const { data: existingRequest } = await supabase
    .from("agreement_rule_delete_requests")
    .select("id")
    .eq("rule_id", ruleId)
    .maybeSingle();

  if (existingRequest) {
    return { success: true, pending: true };
  }

  const { error: reqError } = await supabase
    .from("agreement_rule_delete_requests")
    .insert({
      rule_id: ruleId,
      group_id: rule.group_id,
      requested_by: user.id,
    });

  if (reqError) return { error: reqError.message };

  revalidatePath("/agreement");
  return { success: true, pending: true };
}

/**
 * The rule creator approves or rejects a pending rule delete request.
 */
export async function voteRuleDelete(requestId, approved) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: request } = await supabase
    .from("agreement_rule_delete_requests")
    .select("id, rule_id, group_id")
    .eq("id", requestId)
    .single();

  if (!request) return { error: "Request not found" };

  // Verify the current user is the rule creator
  const { data: rule } = await supabase
    .from("agreement_rules")
    .select("created_by")
    .eq("id", request.rule_id)
    .single();

  if (!rule || rule.created_by !== user.id)
    return { error: "Only the rule creator can approve this deletion" };

  if (!approved) {
    // Rejection — cancel the request
    await supabase
      .from("agreement_rule_delete_requests")
      .delete()
      .eq("id", requestId);

    revalidatePath("/agreement");
    return { success: true, cancelled: true };
  }

  // Approved — delete the rule (cascade handles the request)
  const { error: delError } = await supabase
    .from("agreement_rules")
    .delete()
    .eq("id", request.rule_id);

  if (delError) return { error: delError.message };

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