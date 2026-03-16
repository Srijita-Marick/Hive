"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/lib/validators";

export async function updateProfile(formData) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // validate name (keep your current schema)
  const result = updateProfileSchema.safeParse({
    fullName: formData.get("fullName"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // preferences from SettingsForm
  const currency = formData.get("currency") || "CAD";
  const defaultSplit = formData.get("defaultSplit") || "equal";
  const emailNotifs = String(formData.get("emailNotifs")) === "true";

  const preferences = {
    currency,
    defaultSplit,
    emailNotifs,
    drinking: Number(formData.get("drinking") ?? 0),
    smoking: Number(formData.get("smoking") ?? 0),
    guests: Number(formData.get("guests") ?? 1),
    noise: Number(formData.get("noise") ?? 1),
    cleanliness: Number(formData.get("cleanliness") ?? 1),
    sleepSchedule: Number(formData.get("sleepSchedule") ?? 1),
    studyAtHome: Number(formData.get("studyAtHome") ?? 1),
  };

  // ✅ upsert so it works even if profiles row doesn't exist yet
  const { error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email,
        full_name: result.data.fullName,
        preferences,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

  if (error) return { error: error.message };

  revalidatePath("/settings");
  return { success: true };
}

export async function uploadAvatar(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const file = formData.get("avatar");
  if (!file || file.size === 0) return { error: "No file provided" };

  const fileExt = file.name.split(".").pop();
  const filePath = `${user.id}/avatar.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) return { error: uploadError.message };

  const { data: urlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: urlData.publicUrl })
    .eq("id", user.id);

  if (updateError) return { error: updateError.message };

  revalidatePath("/settings");
  return { success: true, avatarUrl: urlData.publicUrl };
}
