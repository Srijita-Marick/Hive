"use server";

import { revalidatePath } from "next/cache";
import { createExpenseSchema } from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";

export async function createExpense(formData) {
  const auth = await requireGroupMember();
  if (auth.error) return auth;

  const result = createExpenseSchema.safeParse({
    description: formData.get("description"),
    amount: Number(formData.get("amount")),
    category: formData.get("category"),
    splitType: formData.get("splitType") || "equal",
  });

  if (!result.success) return { error: result.error.issues[0].message };

  const { data: expense, error: expenseError } = await auth.supabase
    .from("expenses")
    .insert({
      group_id: auth.profile.group_id,
      description: result.data.description,
      amount: result.data.amount,
      category: result.data.category,
      paid_by: auth.user.id,
      split_type: result.data.splitType,
    })
    .select()
    .single();

  if (expenseError) return { error: expenseError.message }

  if (result.data.splitType === "equal") {
    const { data: members } = await auth.supabase
      .from("group_members")
      .select("user_id")
      .eq("group_id", auth.profile.group_id);

    if (members?.length) {
      const splitAmount = +(result.data.amount / members.length).toFixed(2);
      const splits = members.map((m) => ({
        expense_id: expense.id,
        user_id: m.user_id,
        amount: splitAmount,
        is_settled: m.user_id === auth.user.id,
      }));

      await auth.supabase.from("expense_splits").insert(splits);
    }
  }

  revalidatePath("/expenses");
  revalidatePath("/home");
  return { success: true };
}

export async function deleteExpense(expenseId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("paid_by", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/expenses");
  revalidatePath("/home");
  return { success: true };
}

export async function settleExpense(splitId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return auth;

  const { error } = await auth.supabase
    .from("expense_splits")
    .update({ is_settled: true })
    .eq("id", splitId);

  if (error) return { error: error.message };

  revalidatePath("/expenses");
  revalidatePath("/home");
  return { success: true };
}
;