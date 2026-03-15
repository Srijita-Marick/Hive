"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createGroupSchema, joinGroupSchema } from "@/lib/validators";
import { ROLES, MAX_GROUP_SIZE } from "@/lib/constants";
import { sendGroupInvite } from "@/lib/email";

export async function createGroup(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const result = createGroupSchema.safeParse({
    name: formData.get("name"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { data: groupId, error: groupError } = await supabase
    .rpc("create_group", { group_name: result.data.name });

  if (groupError) return { error: groupError.message };

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function joinGroup(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const result = joinGroupSchema.safeParse({
    inviteCode: formData.get("inviteCode"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { data: groupId, error: lookupError } = await supabase
    .rpc("lookup_group_by_invite_code", { code: result.data.inviteCode });

  if (lookupError || !groupId) return { error: "Invalid invite code" };

  const group = { id: groupId };

  const { count } = await supabase
    .from("group_members")
    .select("*", { count: "exact", head: true })
    .eq("group_id", group.id);

  if (count >= MAX_GROUP_SIZE) return { error: "Group is full" };

  const { error: memberError } = await supabase
    .from("group_members")
    .insert({ group_id: group.id, user_id: user.id, role: ROLES.MEMBER });

  if (memberError) {
    if (memberError.code === "23505") return { error: "Already a member" };
    return { error: memberError.message };
  }

  await supabase
    .from("profiles")
    .update({ group_id: group.id })
    .eq("id", user.id);

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function leaveGroup() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  await supabase
    .from("group_members")
    .delete()
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id);

  await supabase
    .from("profiles")
    .update({ group_id: null })
    .eq("id", user.id);

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function sendInviteEmail(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const email = formData.get("email")?.toString().trim();
  if (!email || !/^[\w-.+]+@([\w-]+\.)+[\w-]{2,8}$/.test(email)) {
    return { error: "Please enter a valid email" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const { data: group } = await supabase
    .from("groups")
    .select("name, invite_code")
    .eq("id", profile.group_id)
    .single();

  if (!group) return { error: "Group not found" };

  try {
    await sendGroupInvite({
      to: email,
      inviterName: profile.full_name || profile.email,
      groupName: group.name,
      inviteCode: group.invite_code,
    });
  } catch {
    return { error: "Failed to send email. Try again later." };
  }

  return { success: true };
}

export async function renameGroup(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const result = createGroupSchema.safeParse({
    name: formData.get("name"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const { data: adminCheck } = await supabase
    .from("group_members")
    .select("role")
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id)
    .single();

  if (adminCheck?.role !== ROLES.ADMIN) return { error: "Not authorized" };

  const { error } = await supabase
    .from("groups")
    .update({ name: result.data.name })
    .eq("id", profile.group_id);

  if (error) return { error: error.message };

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function transferAdmin(memberId) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const { data: adminCheck } = await supabase
    .from("group_members")
    .select("role")
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id)
    .single();

  if (adminCheck?.role !== ROLES.ADMIN) return { error: "Not authorized" };

  const { error: promoteError } = await supabase
    .from("group_members")
    .update({ role: ROLES.ADMIN })
    .eq("group_id", profile.group_id)
    .eq("user_id", memberId);

  if (promoteError) return { error: promoteError.message };

  await supabase
    .from("group_members")
    .update({ role: ROLES.MEMBER })
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id);

  revalidatePath("/group");
  return { success: true };
}

export async function deleteGroup() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const { data: adminCheck } = await supabase
    .from("group_members")
    .select("role")
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id)
    .single();

  if (adminCheck?.role !== ROLES.ADMIN) return { error: "Not authorized" };

  const groupId = profile.group_id;

  await supabase
    .from("profiles")
    .update({ group_id: null })
    .eq("group_id", groupId);

  await supabase
    .from("group_members")
    .delete()
    .eq("group_id", groupId);

  const { error } = await supabase
    .from("groups")
    .delete()
    .eq("id", groupId);

  if (error) return { error: error.message };

  revalidatePath("/group");
  revalidatePath("/home");
  return { success: true };
}

export async function removeMember(memberId) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const { data: adminCheck } = await supabase
    .from("group_members")
    .select("role")
    .eq("group_id", profile.group_id)
    .eq("user_id", user.id)
    .single();

  if (adminCheck?.role !== ROLES.ADMIN) return { error: "Not authorized" };

  await supabase
    .from("group_members")
    .delete()
    .eq("group_id", profile.group_id)
    .eq("user_id", memberId);

  await supabase
    .from("profiles")
    .update({ group_id: null })
    .eq("id", memberId);

  revalidatePath("/group");
  return { success: true };
}
