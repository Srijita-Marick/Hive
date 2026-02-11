"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createGroupSchema, joinGroupSchema } from "@/lib/validators";
import { ROLES, MAX_GROUP_SIZE } from "@/lib/constants";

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

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .insert({ name: result.data.name, created_by: user.id })
    .select()
    .single();

  if (groupError) return { error: groupError.message };

  const { error: memberError } = await supabase
    .from("group_members")
    .insert({ group_id: group.id, user_id: user.id, role: ROLES.ADMIN });

  if (memberError) return { error: memberError.message };

  await supabase
    .from("profiles")
    .update({ group_id: group.id })
    .eq("id", user.id);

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

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .select("id")
    .eq("invite_code", result.data.inviteCode)
    .single();

  if (groupError || !group) return { error: "Invalid invite code" };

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
