"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth";

export async function createChat(formData) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error };

  const name = formData.get("name");

  const { data: conversation, error: convError } = await auth.supabase
    .from("conversations")
    .insert({ name, type: "group", group_id: auth.profile.group_id })
    .select()
    .single();

  if (convError) return { error: convError.message };

  revalidatePath("/chat");
  return { success: true };
}