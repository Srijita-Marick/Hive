"use server";

import { revalidatePath } from "next/cache";
import { updateProfileSchema } from "@/lib/validators";
import { getAuthenticatedUser } from "@/lib/auth";

export async function updateProfile(formData) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const result = updateProfileSchema.safeParse({
    fullName: formData.get("fullName"),
  });

  if (!result.success) return { error: result.error.issues[0].message };

  const preferences = {
    currency: formData.get("currency") || "CAD",
    defaultSplit: formData.get("defaultSplit") || "equal",
    emailNotifs: String(formData.get("emailNotifs")) === "true",
    drinking: Number(formData.get("drinking") ?? 0),
    smoking: Number(formData.get("smoking") ?? 0),
    guests: Number(formData.get("guests") ?? 1),
    noise: Number(formData.get("noise") ?? 1),
    cleanliness: Number(formData.get("cleanliness") ?? 1),
    sleepSchedule: Number(formData.get("sleepSchedule") ?? 1),
    studyAtHome: Number(formData.get("studyAtHome") ?? 1),
  };

  const { error } = await auth.supabase
    .from("profiles")
    .upsert(
      {
        id: auth.user.id,
        email: auth.user.email,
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
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const file = formData.get("avatar");
  if (!file || file.size === 0) return { error: "No file provided" };

  const fileExt = file.name.split(".").pop();
  const filePath = `${auth.user.id}/avatar.${fileExt}`;

  const { error: uploadError } = await auth.supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) return { error: uploadError.message };

  const { data: urlData } = auth.supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const { error: updateError } = await auth.supabase
    .from("profiles")
    .update({ avatar_url: urlData.publicUrl })
    .eq("id", auth.user.id);

  if (updateError) return { error: updateError.message };

  revalidatePath("/settings");
  return { success: true, avatarUrl: urlData.publicUrl };
}
