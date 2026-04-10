import { createSupabaseServer } from "@/lib/supabase/server";
import { CachedPage } from "@/components/providers/cached-page";
import { getRemainingSplitAmount, sumCurrency } from "@/lib/currency";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  // if somehow no user
  if (!user) {
    return <div className="p-6">Not signed in.</div>;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, group_id, preferences, created_at")
    .eq("id", user.id)
    .single();

  // ✅ If profile row doesn't exist yet, show SettingsForm with safe defaults
  if (!profile) {
    return (
      <SettingsForm
        profile={{ id: user.id, email: user.email, full_name: "", preferences: {} }}
        group={null}
        stats={{ totalSpent: 0, expensesCount: 0, youOwe: 0, youAreOwed: 0 }}
      />
    );
  }

  // ✅ If no group yet, don’t run any group-dependent queries
  if (!profile.group_id) {
    return (
      <SettingsForm
        profile={profile}
        group={null}
        stats={{ totalSpent: 0, expensesCount: 0, youOwe: 0, youAreOwed: 0 }}
      />
    );
  }

  // GROUP
  const { data: groupRow } = await supabase
    .from("groups")
    .select("id, name")
    .eq("id", profile.group_id)
    .single();

  const { count: memberCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("group_id", profile.group_id);

  const group = { ...groupRow, memberCount: memberCount ?? 0 };

  // STATS
  const { data: myExpenses } = await supabase
    .from("expenses")
    .select("amount")
    .eq("paid_by", user.id)
    .eq("group_id", profile.group_id);

  const totalSpent = (myExpenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const expensesCount = myExpenses?.length || 0;

  const { data: myUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, settled_amount, expenses!inner(paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id);

  const youOwe = sumCurrency(
    (myUnsettled || [])
      .filter((s) => s.expenses.paid_by !== user.id)
      .map((s) => getRemainingSplitAmount(s))
  );

  const { data: othersUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, settled_amount, expenses!inner(paid_by, group_id)")
    .eq("expenses.paid_by", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id)
    .neq("user_id", user.id);

  const youAreOwed = sumCurrency(
    (othersUnsettled || []).map((s) => getRemainingSplitAmount(s))
  );

  const stats = { totalSpent, expensesCount, youOwe, youAreOwed };
  return (
    <CachedPage cacheKey="settings" data={{ profile, group, stats }}>
      <SettingsForm profile={profile} group={group} stats={stats} />
    </CachedPage>
  );
}
