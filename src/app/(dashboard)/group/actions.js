"use server";

import { revalidatePath } from "next/cache";
import { createGroupSchema, joinGroupSchema } from "@/lib/validators";
import { ROLES, MAX_GROUP_SIZE } from "@/lib/constants";
import { sendGroupInvite } from "@/lib/email";
import { getAuthenticatedUser, requireGroupMember, requireAdmin } from "@/lib/auth";

export async function createGroup(formData) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const result = createGroupSchema.safeParse({ name: formData.get("name") });
  if (!result.success) return { error: result.error.issues[0].message };

  const { error } = await auth.supabase
    .rpc("create_group", { group_name: result.data.name });

  if (error) return { error: error.message };

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function joinGroup(formData) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const result = joinGroupSchema.safeParse({ inviteCode: formData.get("inviteCode") });
  if (!result.success) return { error: result.error.issues[0].message };

  const { data: groupId, error: lookupError } = await auth.supabase
    .rpc("lookup_group_by_invite_code", { code: result.data.inviteCode });

  if (lookupError || !groupId) return { error: "Invalid invite code" };

  const { count } = await auth.supabase
    .from("group_members")
    .select("*", { count: "exact", head: true })
    .eq("group_id", groupId);

  if (count >= MAX_GROUP_SIZE) return { error: "Group is full" };

  const { error: memberError } = await auth.supabase
    .from("group_members")
    .insert({ group_id: groupId, user_id: auth.user.id, role: ROLES.MEMBER });

  if (memberError) {
    if (memberError.code === "23505") return { error: "Already a member" };
    return { error: memberError.message };
  }

  await auth.supabase
    .from("profiles")
    .update({ group_id: groupId })
    .eq("id", auth.user.id);

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function leaveGroup() {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const { data: adminCheck } = await auth.supabase
    .from("group_members")
    .select("role")
    .eq("group_id", auth.profile.group_id)
    .eq("user_id", auth.user.id)
    .single();

  if (adminCheck?.role === "admin") {
    const { count } = await auth.supabase
      .from("group_members")
      .select("*", { count: "exact", head: true })
      .eq("group_id", auth.profile.group_id);

    if (count > 1) {
      return { error: "Transfer admin role before leaving" };
    }
  }

  await auth.supabase
    .from("group_members")
    .delete()
    .eq("group_id", auth.profile.group_id)
    .eq("user_id", auth.user.id);

  await auth.supabase
    .from("profiles")
    .update({ group_id: null })
    .eq("id", auth.user.id);

  await auth.supabase
    .from("subletters")
    .update({
      subletter_id: null,
      status: "pending",
    })
    .eq("subletter_id", auth.user.id);

  revalidatePath("/group");
  revalidatePath("/home");
  revalidatePath("/subletter");
  revalidatePath("/subletter/checklist");
  return { success: true };
}

export async function sendInviteEmail(formData) {
  const auth = await requireGroupMember("group_id, full_name, email");
  if (auth.error) return auth;

  const email = formData.get("email")?.toString().trim();
  if (!email || !/^[\w-.+]+@([\w-]+\.)+[\w-]{2,8}$/.test(email)) {
    return { error: "Please enter a valid email" };
  }

  const { data: group } = await auth.supabase
    .from("groups")
    .select("name, invite_code")
    .eq("id", auth.profile.group_id)
    .single();

  if (!group) return { error: "Group not found" };

  try {
    await sendGroupInvite({
      to: email,
      inviterName: auth.profile.full_name || auth.profile.email,
      groupName: group.name,
      inviteCode: group.invite_code,
    });
  } catch (err) {
    console.error("sendInviteEmail failed:", err);
    return { error: err?.message || "Failed to send email. Try again later." };
  }

  return { success: true };
}

export async function renameGroup(formData) {
  const auth = await requireAdmin();
  if (auth.error) return auth;

  const result = createGroupSchema.safeParse({ name: formData.get("name") });
  if (!result.success) return { error: result.error.issues[0].message };

  const { error } = await auth.supabase
    .from("groups")
    .update({ name: result.data.name })
    .eq("id", auth.profile.group_id);

  if (error) return { error: error.message };

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function transferAdmin(memberId) {
  const auth = await requireAdmin();
  if (auth.error) return auth;

  if (!memberId || memberId === auth.user.id) {
    return { error: "Invalid member selected" };
  }

  const { error } = await auth.supabase.rpc("transfer_group_admin", {
    group_id: auth.profile.group_id,
    current_admin_id: auth.user.id,
    new_admin_id: memberId,
  });

  if (error) {
    if (error.code === "MY001") {
      return { error: "Only the current admin can transfer admin access" };
    }
    if (error.code === "MY002") {
      return { error: "Selected member is not in the group" };
    }
    if (error.code === "MY003") {
      return { error: "You cannot transfer admin to yourself" };
    }
    return { error: error.message };
  }

  revalidatePath("/group");
  return { success: true };
}

export async function deleteGroup() {
  const auth = await requireAdmin();
  if (auth.error) return auth;

  const groupId = auth.profile.group_id;

  await auth.supabase
    .from("profiles")
    .update({ group_id: null })
    .eq("group_id", groupId);

  await auth.supabase
    .from("group_members")
    .delete()
    .eq("group_id", groupId);

  const { error } = await auth.supabase
    .from("groups")
    .delete()
    .eq("id", groupId);

  if (error) return { error: error.message };

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function removeMember(memberId) {
  const auth = await requireAdmin();
  if (auth.error) return auth;

  if (memberId === auth.user.id) return { error: "Cannot remove yourself" };

  await auth.supabase
    .from("group_members")
    .delete()
    .eq("group_id", auth.profile.group_id)
    .eq("user_id", memberId);

  await auth.supabase
    .from("profiles")
    .update({ group_id: null })
    .eq("id", memberId);

  revalidatePath("/group");
  return { success: true };
}

export async function updateNickname(nickname) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const trimmed = nickname?.trim() || null;

  const { error } = await auth.supabase
    .from("group_members")
    .update({ nickname: trimmed })
    .eq("group_id", auth.profile.group_id)
    .eq("user_id", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/group");
  return { success: true };
}
