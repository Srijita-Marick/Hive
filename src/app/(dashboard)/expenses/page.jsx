import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { BalanceSummary } from "@/components/expenses/balance-summary";
import { ExpenseCard } from "@/components/expenses/expense-card";
import { ExpenseForm } from "@/components/expenses/expense-form";

export default async function ExpensesPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) {
    return (
      <PageWrapper title="Expenses">
        <p className="text-hive-slate">Join a group to start tracking expenses.</p>
      </PageWrapper>
    );
  }

  const { data: expenses } = await supabase
    .from("expenses")
    .select("*, profiles(full_name, email)")
    .eq("group_id", profile.group_id)
    .order("created_at", { ascending: false });

  const { data: myUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, expenses!inner(paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id);

  const youOwe = (myUnsettled || [])
    .filter((s) => s.expenses.paid_by !== user.id)
    .reduce((sum, s) => sum + Number(s.amount), 0);

  const { data: othersUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, expenses!inner(paid_by, group_id)")
    .eq("expenses.paid_by", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id)
    .neq("user_id", user.id);

  const youAreOwed = (othersUnsettled || [])
    .reduce((sum, s) => sum + Number(s.amount), 0);

  return (
    <PageWrapper title="Expenses">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <BalanceSummary youOwe={youOwe} youAreOwed={youAreOwed} />
        </div>
        <div className="flex justify-end">
          <ExpenseForm />
        </div>
        <div className="space-y-3">
          {expenses?.length ? (
            expenses.map((e) => (
              <ExpenseCard key={e.id} expense={e} currentUserId={user.id} />
            ))
          ) : (
            <p className="text-sm text-hive-slate">No expenses yet.</p>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
