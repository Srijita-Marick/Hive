"use server";

import { revalidatePath } from "next/cache";
import { createChoreSchema } from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";

export async function createChore(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const result = createChoreSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    assignedTo: formData.get("assignedTo") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!result.success) return { error: result.error.issues[0].message };

  const { error } = await auth.supabase.from("chores").insert({
    group_id: auth.profile.group_id,
    title: result.data.title,
    description: result.data.description || null,
    assigned_to: result.data.assignedTo || null,
    created_by: auth.user.id,
    due_date: result.data.dueDate || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/chores");
  revalidatePath("/home");
  return { success: true };
}

export async function updateChore(choreId, updates) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("chores")
    .update(updates)
    .eq("id", choreId);

  if (error) return { error: error.message };

  revalidatePath("/chores");
  revalidatePath("/home");
  return { success: true };
}

export async function deleteChore(choreId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("chores")
    .delete()
    .eq("id", choreId)
    .eq("created_by", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/chores");
  revalidatePath("/home");
  return { success: true };
}
