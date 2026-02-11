"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createChoreSchema } from "@/lib/validators";

export async function createChore(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const result = createChoreSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    assignedTo: formData.get("assignedTo") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { error } = await supabase.from("chores").insert({
    group_id: profile.group_id,
    title: result.data.title,
    description: result.data.description || null,
    assigned_to: result.data.assignedTo || null,
    created_by: user.id,
    due_date: result.data.dueDate || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/chores");
  revalidatePath("/home");
  return { success: true };
}

export async function updateChore(choreId, updates) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("chores")
    .update(updates)
    .eq("id", choreId);

  if (error) return { error: error.message };

  revalidatePath("/chores");
  revalidatePath("/home");
  return { success: true };
}

export async function deleteChore(choreId) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("chores")
    .delete()
    .eq("id", choreId)
    .eq("created_by", user.id);

  if (error) return { error: error.message };

  revalidatePath("/chores");
  revalidatePath("/home");
  return { success: true };
}
