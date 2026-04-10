import Link from "next/link";
import { DollarSign } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { BalanceSummary } from "@/components/expenses/balance-summary";
import { ExpenseCard } from "@/components/expenses/expense-card";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ROUTES } from "@/lib/constants";
import SpendingBarChart from "@/components/expenses/spending-bar-chart";
import { sumByCategory, topExpensesByTitle } from "@/lib/expenses-analytics";
import { BalanceBreakdown } from "@/components/expenses/balance-breakdown";

export default async function ExpensesPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <PageWrapper title="Expenses">
        <p className="text-sm text-hive-slate">You must be signed in.</p>
      </PageWrapper>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) {
    return (
      <PageWrapper title="Expenses">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <DollarSign className="h-12 w-12 text-hive-slate" />
            <h2 className="text-lg font-semibold text-hive-navy">No group yet</h2>
            <p className="text-sm text-hive-slate">
              Join a group to start tracking expenses.
            </p>
            <Link href={ROUTES.GROUP}>
              <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                Set up your group
              </Button>
            </Link>
          </CardContent>
        </Card>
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
    .select("amount, settled_amount, expenses!inner(paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id);

  const { data: othersUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, settled_amount, expenses!inner(paid_by, group_id)")
    .eq("expenses.paid_by", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id)
    .neq("user_id", user.id);
  
  const { data: allUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, settled_amount, user_id, user_name, profiles(full_name, email), expenses!inner(paid_by, paid_by_name, group_id, profiles(full_name, email))")
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id);

  const expensesList = expenses ?? [];
  const myUnsettledList = myUnsettled ?? [];
  const othersUnsettledList = othersUnsettled ?? [];
  const allUnsettledList = allUnsettled ?? [];

const youOwe = myUnsettledList
  .filter((split) => split.expenses.paid_by !== user.id)
  .reduce(
    (sum, split) =>
      sum + (Number(split.amount || 0) - Number(split.settled_amount || 0)),
    0
  );

  const youAreOwed = othersUnsettledList
      .reduce(
    (sum, split) =>
      sum + (Number(split.amount || 0) - Number(split.settled_amount || 0)),
    0
  );

  const categoryData = sumByCategory(expensesList);
  const topItemsData = topExpensesByTitle(expensesList, 5);

  const payerNameMap = new Map(
    expensesList.map((expense) => [
      expense.paid_by,
      expense.paid_by_name ||
        expense.profiles?.full_name ||
        expense.profiles?.email ||
        "Unknown",
    ])
  );

  const debtorNameMap = new Map(
    allUnsettledList.map((split) => [
      split.user_id,
      split.user_name || split.profiles?.full_name || split.profiles?.email || "Unknown",
    ])
  );

  const youOwePeopleMap = new Map();
  const oweYouPeopleMap = new Map();

  for (const split of allUnsettledList) {
    const payerId = split.expenses.paid_by;
    const debtorId = split.user_id;
    const amount =
  Number(split.amount || 0) - Number(split.settled_amount || 0);

    if (!payerId || !debtorId || payerId === debtorId) continue;
    if (amount <= 0) continue;

    if (debtorId === user.id && payerId !== user.id) {
      youOwePeopleMap.set(
        payerId,
        (youOwePeopleMap.get(payerId) || 0) + amount
      );
    }

    if (payerId === user.id && debtorId !== user.id) {
      oweYouPeopleMap.set(
        debtorId,
        (oweYouPeopleMap.get(debtorId) || 0) + amount
      );
    }
  }

  const youOwePeople = Array.from(youOwePeopleMap.entries()).map(
    ([id, amount]) => ({
      id,
      name:
        payerNameMap.get(id) ||
        allUnsettledList.find((split) => split.expenses?.paid_by === id)?.expenses?.paid_by_name ||
        allUnsettledList.find((split) => split.expenses?.paid_by === id)?.expenses?.profiles?.full_name ||
        allUnsettledList.find((split) => split.expenses?.paid_by === id)?.expenses?.profiles?.email ||
        "Unknown",
      amount,
    })
  );

  const oweYouPeople = Array.from(oweYouPeopleMap.entries()).map(
    ([id, amount]) => ({
      id,
      name: debtorNameMap.get(id) || "Unknown",
      amount,
    })
  );

  return (
    <PageWrapper title="Expenses">
      <div className="space-y-6">
        <div className="flex items-center justify-between"> </div>
        <div>
           <BalanceSummary youOwe={youOwe} youAreOwed={youAreOwed} />
          <BalanceBreakdown
          youOwePeople={youOwePeople}
          oweYouPeople={oweYouPeople}
        />
        </div>

        {expensesList.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
          <SpendingBarChart
            data={categoryData}
            title="Spending by category"
            color="#f59e0b"
          />

          <SpendingBarChart
          data={topItemsData}
          title="Top expenses"
          color="#1e293b"
          />
          </div>
        )}

        <div className="flex justify-end">
          <ExpenseForm />
        </div>

        <div className="space-y-3">
          {expensesList.length > 0 ? (
            expensesList.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                currentUserId={user.id}
              />
            ))
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
                <DollarSign className="h-10 w-10 text-hive-slate" />
                <p className="text-sm text-hive-slate">
                  No expenses yet. Add your first shared expense to get started.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
