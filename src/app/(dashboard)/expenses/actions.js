"use server";

import { revalidatePath } from "next/cache";
import { createExpenseSchema } from "@/lib/validators";
import { getAuthenticatedUser, requireGroupMember } from "@/lib/auth";
import { roundCurrency } from "@/lib/currency";
import { createSupabaseServer } from "@/lib/supabase/server";


export async function createExpense(formData) {
  const auth = await requireGroupMember("group_id, full_name, email");
  if (auth.error) return auth;
  const currentUserName =
    auth.profile.full_name || auth.profile.email || auth.user.email || "Unknown";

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
      paid_by_name: currentUserName,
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
      const memberIds = members.map((member) => member.user_id);
      const { data: memberProfiles } = await auth.supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", memberIds);

      const memberNameMap = new Map(
        (memberProfiles ?? []).map((member) => [
          member.id,
          member.full_name || member.email || "Unknown",
        ])
      );

      const splitAmount = +(result.data.amount / members.length).toFixed(2);
      const splits = members.map((m) => ({
        expense_id: expense.id,
        user_id: m.user_id,
        user_name: memberNameMap.get(m.user_id) || "Unknown",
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

export async function settleUpWithUser(otherUserId) {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "No group found" };

  // find all unsettled splits where current user owes otherUserId
  const { data: splits, error: fetchError } = await supabase
    .from("expense_splits")
    .select("id, user_id, expenses!inner(id, paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id)
    .eq("expenses.paid_by", otherUserId);

  if (fetchError) return { error: fetchError.message };

  if (!splits?.length) {
    return { error: "No unsettled balances found" };
  }

  const splitIds = splits.map((split) => split.id);

  const { error: updateError } = await supabase
    .from("expense_splits")
    .update({ is_settled: true })
    .in("id", splitIds);

  if (updateError) return { error: updateError.message };

  revalidatePath("/expenses");
  revalidatePath("/group");

  return { success: true };
};

export async function settleAmountWithUser(otherUserId, settleAmount) {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const amountToSettle = roundCurrency(settleAmount);
  if (!amountToSettle || amountToSettle <= 0) {
    return { error: "Enter a valid amount" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) return { error: "No group found" };

  const { data: splits, error: fetchError } = await supabase
    .from("expense_splits")
    .select("id, amount, settled_amount, expenses!inner(id, paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id)
    .eq("expenses.paid_by", otherUserId)
    .order("id", { ascending: true });

  if (fetchError) return { error: fetchError.message };
  if (!splits?.length) return { error: "No unsettled balances found" };

  let remainingToApply = amountToSettle;

  for (const split of splits) {
    if (remainingToApply <= 0) break;

    const total = roundCurrency(split.amount);
    const alreadySettled = roundCurrency(split.settled_amount);
    const remaining = roundCurrency(total - alreadySettled);

    if (remaining <= 0) continue;

    const payment = roundCurrency(Math.min(remaining, remainingToApply));
    const newSettledAmount = roundCurrency(alreadySettled + payment);
    const fullySettled = newSettledAmount >= total;

    const { error: updateError } = await supabase
      .from("expense_splits")
      .update({
        settled_amount: fullySettled ? total : newSettledAmount,
        is_settled: fullySettled,
      })
      .eq("id", split.id);

    if (updateError) return { error: updateError.message };

    remainingToApply = roundCurrency(remainingToApply - payment);
  }

  revalidatePath("/expenses");
  revalidatePath("/group");

  return { success: true };
}
