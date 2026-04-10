"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth";

export async function createSublet(formData) {
  const auth = await getAuthenticatedUser("group_id, full_name, email");
  if (auth.error) {
    throw new Error(`Auth error: ${auth.error}`);
  }

  const title = formData.get("title")?.toString().trim();
  const description = formData.get("description")?.toString().trim() || null;
  const price = Number(formData.get("price"));
  const city = formData.get("city")?.toString().trim() || null;
  const availableFrom = formData.get("availableFrom") || null;
  const availableTo = formData.get("availableTo") || null;
  const imageUrlsRaw = formData.get("imageUrls")?.toString() || "[]";

  let imageUrls = [];
  try {
    imageUrls = JSON.parse(imageUrlsRaw);
  } catch {
    imageUrls = [];
  }

  if (!title) throw new Error("Title is required");
  if (!price || price <= 0) throw new Error("Valid price required");

  const { error } = await auth.supabase.from("sublets").insert({
    group_id: auth.profile?.group_id || null,
    posted_by: auth.user.id,
    posted_by_name:
      auth.profile?.full_name ||
      auth.profile?.email?.split("@")[0] ||
      "User",
    posted_by_email: auth.profile?.email || null,
    title,
    description,
    price,
    city,
    available_from: availableFrom,
    available_to: availableTo,
    image_urls: imageUrls,
  });

  if (error) {
    throw new Error(`Insert error: ${error.message}`);
  }

  revalidatePath("/sublet");
  revalidatePath("/home");
  redirect("/sublet");
}

export async function updateSublet(subletId, formData) {
  const auth = await getAuthenticatedUser("group_id, full_name, email");
  if (auth.error) {
    throw new Error(`Auth error: ${auth.error}`);
  }

  const title = formData.get("title")?.toString().trim();
  const description = formData.get("description")?.toString().trim() || null;
  const price = Number(formData.get("price"));
  const city = formData.get("city")?.toString().trim() || null;
  const availableFrom = formData.get("availableFrom") || null;
  const availableTo = formData.get("availableTo") || null;
  const imageUrlsRaw = formData.get("imageUrls")?.toString() || "[]";

  let imageUrls = [];
  try {
    imageUrls = JSON.parse(imageUrlsRaw);
  } catch {
    imageUrls = [];
  }

  if (!title) throw new Error("Title is required");
  if (!price || price <= 0) throw new Error("Valid price required");

  const { error } = await auth.supabase
    .from("sublets")
    .update({
      posted_by_name:
        auth.profile?.full_name ||
        auth.profile?.email?.split("@")[0] ||
        "User",
      posted_by_email: auth.profile?.email || null,
      title,
      description,
      price,
      city,
      available_from: availableFrom,
      available_to: availableTo,
      image_urls: imageUrls,
    })
    .eq("id", subletId)
    .eq("posted_by", auth.user.id);

  if (error) {
    throw new Error(`Update error: ${error.message}`);
  }

  revalidatePath("/sublet");
  revalidatePath(`/sublet/${subletId}`);
  redirect(`/sublet/${subletId}`);
}

export async function deleteSublet(subletId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) {
    throw new Error(`Auth error: ${auth.error}`);
  }

  const { error } = await auth.supabase
    .from("sublets")
    .delete()
    .eq("id", subletId)
    .eq("posted_by", auth.user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/sublet");
  revalidatePath("/home");
  redirect("/sublet");
}