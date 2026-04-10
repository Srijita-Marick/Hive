"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";
import { sendSubletterInvite } from "@/lib/email";
import { redirect } from "next/navigation";

function makeInviteCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function fallbackNameFromEmail(email) {
  if (!email) return "Pending Subletter";
  return email.split("@")[0];
}

export async function generateSubletterInviteCode() {
  const auth = await requireGroupMember("group_id");
  if (auth.error) return auth;

  const inviteCode = makeInviteCode();

  const { error } = await auth.supabase.from("subletters").insert({
    group_id: auth.profile.group_id,
    primary_tenant_id: auth.user.id,
    full_name: "Pending Subletter",
    email: null,
    invite_code: inviteCode,
    status: "pending",
  });

  if (error) return { error: error.message };

  revalidatePath("/subletter");
  redirect("/subletter");
}

export async function createSubletter(formData) {
  const auth = await requireGroupMember("group_id, full_name, email");
  if (auth.error) return auth;

  const rawFullName = formData.get("fullName")?.toString().trim() || "";
  const email = formData.get("email")?.toString().trim() || null;

  if (!rawFullName && !email) {
    return { error: "Enter a name or an email" };
  }

  const fullName = rawFullName || fallbackNameFromEmail(email);
  const inviteCode = makeInviteCode();

  const { data: group } = await auth.supabase
    .from("groups")
    .select("name")
    .eq("id", auth.profile.group_id)
    .single();

  const { error } = await auth.supabase.from("subletters").insert({
    group_id: auth.profile.group_id,
    primary_tenant_id: auth.user.id,
    full_name: fullName,
    email,
    invite_code: inviteCode,
    status: "pending",
  });

  if (error) return { error: error.message };

  if (email) {
  const result = await sendSubletterInvite({
    to: email,
    inviterName: auth.profile.full_name || auth.profile.email || "A roommate",
    subletterName: fullName,
    groupName: group?.name || "your group",
    inviteCode,
  });

  if (result?.error) {
    return { error: "Invite created, but email failed to send." };
  }
}

  revalidatePath("/subletter");
  redirect("/subletter");
}

export async function joinSubletterByCode(formData) {
  const auth = await getAuthenticatedUser("group_id");
  if (auth.error) return auth;

  const inviteCode = formData.get("inviteCode")?.toString().trim();

  if (!inviteCode) {
    return { error: "Invite code is required" };
  }

  const { data: subletter, error: lookupError } = await auth.supabase
    .from("subletters")
    .select("*")
    .eq("invite_code", inviteCode)
    .single();

  if (lookupError || !subletter) {
    return { error: "Invalid invite code" };
  }

  if (subletter.subletter_id) {
    return { error: "This invite code has already been used" };
  }

  if (auth.profile?.group_id && auth.profile.group_id !== subletter.group_id) {
    return { error: "Leave your current group before joining as a subletter." };
  }

  const { data: joiningProfile } = await auth.supabase
  .from("profiles")
  .select("full_name, email")
  .eq("id", auth.user.id)
  .single();

const { error: updateSubletterError } = await auth.supabase
  .from("subletters")
  .update({
    subletter_id: auth.user.id,
    status: "active",
    full_name:
      joiningProfile?.full_name ||
      joiningProfile?.email?.split("@")[0] ||
      "Subletter",
    email: joiningProfile?.email || null,
  })
  .eq("id", subletter.id);

  if (updateSubletterError) {
    return { error: updateSubletterError.message };
  }

  const { error: updateProfileError } = await auth.supabase
    .from("profiles")
    .update({ group_id: subletter.group_id })
    .eq("id", auth.user.id);

  if (updateProfileError) {
    return { error: updateProfileError.message };
  }

  const { error: memberError } = await auth.supabase
    .from("group_members")
    .insert({
      group_id: subletter.group_id,
      user_id: auth.user.id,
      role: "member",
    });

  if (memberError && memberError.code !== "23505") {
    return { error: memberError.message };
  }

  revalidatePath("/subletter");
  revalidatePath("/subletter/checklist");
  redirect("/subletter");
}

export async function deleteSubletter(subletterId) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const { data: subletter, error: fetchError } = await auth.supabase
    .from("subletters")
    .select("id, group_id, subletter_id, primary_tenant_id")
    .eq("id", subletterId)
    .eq("primary_tenant_id", auth.user.id)
    .single();

  if (fetchError || !subletter) {
    return { error: "Subletter not found" };
  }

  if (subletter.subletter_id) {
    await auth.supabase
      .from("group_members")
      .delete()
      .eq("group_id", subletter.group_id)
      .eq("user_id", subletter.subletter_id);

    await auth.supabase
      .from("profiles")
      .update({ group_id: null })
      .eq("id", subletter.subletter_id);
  }

  const { error: deleteChecklistError } = await auth.supabase
    .from("move_out_checklists")
    .delete()
    .eq("subletter_id", subletter.id);

  if (deleteChecklistError) {
    return { error: deleteChecklistError.message };
  }

  const { error: deleteSubletterError } = await auth.supabase
    .from("subletters")
    .delete()
    .eq("id", subletterId)
    .eq("primary_tenant_id", auth.user.id);

  if (deleteSubletterError) {
    return { error: deleteSubletterError.message };
  }

  revalidatePath("/subletter");
  revalidatePath("/subletter/checklist");
  revalidatePath("/group");
  return { success: true };
}

export async function createMoveOutChecklist(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const subletterRecordId = formData.get("subletterRecordId");

  if (!subletterRecordId) {
    return { error: "Subletter is required" };
  }

  const { data: existingChecklist } = await auth.supabase
    .from("move_out_checklists")
    .select("id")
    .eq("subletter_id", subletterRecordId)
    .maybeSingle();

  if (!existingChecklist) {
    const { error } = await auth.supabase
      .from("move_out_checklists")
      .insert({
        subletter_id: subletterRecordId,
        created_by: auth.user.id,
      });

    if (error) return { error: error.message };
  }

  revalidatePath("/subletter/checklist");
  redirect("/subletter/checklist");
}

export async function updateReleaseDate(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const checklistId = formData.get("checklistId");
  const releaseDate = formData.get("releaseDate") || null;

  if (!checklistId) {
    return { error: "Checklist is required" };
  }

  const { error } = await auth.supabase
    .from("move_out_checklists")
    .update({ release_date: releaseDate })
    .eq("id", checklistId);

  if (error) return { error: error.message };

  revalidatePath("/subletter/checklist");
  return { success: true };
}

export async function createMoveOutTask(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const checklistId = formData.get("checklistId");
  const title = formData.get("title")?.toString().trim();
  const dueDate = formData.get("dueDate") || null;

  if (!title) return { error: "Task title is required" };
  if (!checklistId) return { error: "Checklist is required" };

  const { error } = await auth.supabase.from("move_out_tasks").insert({
    checklist_id: checklistId,
    title,
    due_date: dueDate,
    assigned_to: auth.user.id,
    status: "pending",
  });

  if (error) return { error: error.message };

  revalidatePath("/subletter/checklist");
  return { success: true };
}

export async function updateMoveOutTaskStatus(taskId, status) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("move_out_tasks")
    .update({ status })
    .eq("id", taskId);

  if (error) return { error: error.message };

  revalidatePath("/subletter/checklist");
  return { success: true };
}

export async function deleteMoveOutTask(taskId) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("move_out_tasks")
    .delete()
    .eq("id", taskId);

  if (error) return { error: error.message };

  revalidatePath("/subletter/checklist");
  return { success: true };
}