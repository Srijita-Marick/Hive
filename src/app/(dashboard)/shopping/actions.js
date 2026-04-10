"use server";

import { revalidatePath } from "next/cache";
import { createShoppingItemSchema } from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";

function getDisplayName(profile) {
  return (
    profile?.full_name?.trim() ||
    profile?.email?.split("@")[0] ||
    "Unnamed user"
  );
}

export async function createItem(formData) {
    const auth = await requireGroupMember();
    if (auth.error) return auth;
  
    const result = createShoppingItemSchema.safeParse({
      name: formData.get("name"),
      description: formData.get("description"),
      quantity: Number(formData.get("quantity")),
      category: formData.get("category"),
      is_bought: false,
      bought_by: null,
      sharedWith: formData.getAll("sharedWith"),
    });
  
    if (!result.success) return { error: result.error.issues[0].message };
  
    const { data: item, error: itemError } = await auth.supabase
      .from("shopping_items")
      .insert({
        group_id: auth.profile.group_id,
        created_by: auth.user.id,
        name: result.data.name,
        description: result.data.description,
        quantity: result.data.quantity,
        category: result.data.category,
        is_bought: result.data.is_bought,
        bought_by: null,
      })
      .select()
      .single();
  
    if (itemError) return { error: itemError.message }
    let userIds = [];
    const sharedWith = result.data.sharedWith;
    if (sharedWith.includes("all")) {
      const { data: members, error: membersError } = await auth.supabase
        .from("group_members")
        .select("user_id")
        .eq("group_id", auth.profile.group_id);

      if (membersError) return { error: membersError.message };
        userIds = members.map(m => m.user_id); // keep as string
    } else {
        userIds = sharedWith;
    }
    if (userIds.length > 0) {
    const { error: visibilityError } = await auth.supabase
      .from("shopping_item_visibility")
      .insert(userIds.map((user_id) => ({ item_id: item.id, user_id })));

    if (visibilityError) return { error: visibilityError.message };
  }
    revalidatePath("/shopping");
    revalidatePath("/home");
    return { success: true };
}

export async function updateItem(itemId, updates) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("shopping_items")
    .update(updates)
    .eq("id", itemId);

  if (error) return { error: error.message };

  revalidatePath("/shopping");
  revalidatePath("/home");
  return { success: true };
}

export async function deleteItem(itemId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("shopping_items")
    .delete()
    .eq("id", itemId)
    .eq("created_by", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/shopping");
  revalidatePath("/home");
  return { success: true };
}
async function fetchUsers(){
    const auth = await getAuthenticatedUser();
  
    const { data: profile, error: profileError } = await auth.supabase
      .from("profiles")
      .select("group_id")
      .eq("id", auth.user.id)
      .single();
    if (profileError) throw profileError;
  // get members of the group
  const { data: members, error: membersError } = await auth.supabase
    .from("group_members")
    .select("user_id, profiles(full_name, email)") // assumes FK called 'profiles'
    .eq("group_id", profile.group_id);
  if (membersError) throw membersError;
  return {data: members};
}
export async function fetchVisibleTo(item_id){
  const auth = await getAuthenticatedUser();
  const { data: visibilityData = [], error: visibilityError } = await auth.supabase
    .from("shopping_item_visibility")
    .select("item_id, user_id")
    .eq("item_id", item_id);
  if (visibilityError) return { error: visibilityError.message };
  let all_members = (await fetchUsers()).data;
   const visibleUsers = all_members
      .filter((member) => visibilityData.some((v) => v.user_id === member.user_id))
      .map((member) => ({
        user_id: member.user_id,
        full_name: getDisplayName(member.profiles),
    }));
    return visibleUsers;
}
