"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createExpenseSchema } from "@/lib/validators";

export async function createExpense(formData) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "Not in a group" };

  const result = createExpenseSchema.safeParse({
    description: formData.get("description"),
    amount: Number(formData.get("amount")),
    category: formData.get("category"),
    splitType: formData.get("splitType") || "equal",
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { data: expense, error: expenseError } = await supabase
    .from("expenses")
    .insert({
      group_id: profile.group_id,
      description: result.data.description,
      amount: result.data.amount,
      category: result.data.category,
      paid_by: user.id,
      split_type: result.data.splitType,
    })
    .select()
    .single();

  if (expenseError) return { error: expenseError.message };

  if (result.data.splitType === "equal") {
    const { data: members } = await supabase
      .from("group_members")
      .select("user_id")
      .eq("group_id", profile.group_id);

    if (members?.length) {
      const splitAmount = +(result.data.amount / members.length).toFixed(2);
      const splits = members.map((m) => ({
        expense_id: expense.id,
        user_id: m.user_id,
        amount: splitAmount,
        is_settled: m.user_id === user.id,
      }));

      await supabase.from("expense_splits").insert(splits);
    }
  }

  revalidatePath("/expenses");
  revalidatePath("/home");
  return { success: true };
}

export async function deleteExpense(expenseId) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("paid_by", user.id);

  if (error) return { error: error.message };

  revalidatePath("/expenses");
  revalidatePath("/home");
  return { success: true };
}

export async function settleExpense(splitId) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("expense_splits")
    .update({ is_settled: true })
    .eq("id", splitId);

  if (error) return { error: error.message };

  revalidatePath("/expenses");
  revalidatePath("/home");
  return { success: true };
}
