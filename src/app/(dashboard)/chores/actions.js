"use server";

import { revalidatePath } from "next/cache";
import { createChoreSchema } from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";
import { sendChoreAssignedEmail } from "@/lib/emails/chore-assigned";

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

  // Send assignment email if someone was assigned
  if (result.data.assignedTo) {
    const { data: assignee } = await auth.supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", result.data.assignedTo)
      .single();

    if (assignee) {
      await sendChoreAssignedEmail({
        assigneeName: assignee.full_name,
        assigneeEmail: assignee.email,
        choreTitle: result.data.title,
        choreDescription: result.data.description || null,
        dueDate: result.data.dueDate || null,
      });
    }
  }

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

  // Send assignment email if assigned_to changed
  if (updates.assigned_to) {
    const { data: assignee } = await auth.supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", updates.assigned_to)
      .single();

    const { data: chore } = await auth.supabase
      .from("chores")
      .select("title, description, due_date")
      .eq("id", choreId)
      .single();

    if (assignee && chore) {
      await sendChoreAssignedEmail({
        assigneeName: assignee.full_name,
        assigneeEmail: assignee.email,
        choreTitle: chore.title,
        choreDescription: chore.description,
        dueDate: chore.due_date,
      });
    }
  }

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