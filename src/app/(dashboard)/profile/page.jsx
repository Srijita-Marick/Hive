import { createSupabaseServer } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CachedPage } from "@/components/providers/cached-page";
import { getRemainingSplitAmount, sumCurrency } from "@/lib/currency";

function prefLabel(value, labels = ["No", "Occasionally", "Regularly"]) {
  return labels[value ?? 0] ?? labels[0];
}

function PreferenceBar({
  label,
  value = 0,
  labels = ["No", "Occasionally", "Regularly"],
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-hive-navy">{label}</p>
        <span className="text-xs text-hive-slate">
          {prefLabel(value, labels)}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-muted">
        <div
          className="h-2 rounded-full bg-hive-honey transition-all"
          style={{ width: `${((value ?? 0) / 2) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default async function ProfilePage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <div className="p-6">Not signed in.</div>;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, group_id, preferences, created_at")
    .eq("id", user.id)
    .single();

  let group = null;
  let stats = {
    totalSpent: 0,
    expensesCount: 0,
    youOwe: 0,
    youAreOwed: 0,
  };

  if (profile?.group_id) {
    const { data: groupRow } = await supabase
      .from("groups")
      .select("id, name")
      .eq("id", profile.group_id)
      .single();

    const { count: memberCount } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("group_id", profile.group_id);

    group = {
      ...groupRow,
      memberCount: memberCount ?? 0,
    };

    const { data: myExpenses } = await supabase
      .from("expenses")
      .select("amount")
      .eq("paid_by", user.id)
      .eq("group_id", profile.group_id);

    const totalSpent = (myExpenses || []).reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );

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

    stats = {
      totalSpent,
      expensesCount,
      youOwe,
      youAreOwed,
    };
  }

  const prefs = profile?.preferences || {};

  return (
    <CachedPage cacheKey="profile" data={{ profile, group, stats }}>
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 pt-6 pb-5">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Profile</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-hive-wax text-hive-navy text-2xl font-semibold">
                {(profile?.full_name || profile?.email || "?")
                  .slice(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-2xl font-semibold text-hive-navy">
                {profile?.full_name || "No name set"}
              </p>
              <p className="text-sm text-hive-slate">
                {profile?.email || user.email}
              </p>
              <p className="text-xs text-hive-slate">
                {profile?.created_at
                  ? `Member since ${new Date(profile.created_at).toLocaleDateString()}`
                  : "New member"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Group</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-hive-slate">Group name</p>
            <p className="text-lg font-semibold text-hive-navy">
              {group?.name || "No group"}
            </p>
          </div>

          <div>
            <p className="text-sm text-hive-slate">Members</p>
            <p className="text-lg font-semibold text-hive-navy">
              {group?.memberCount ?? 0}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Your stats</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">Total spent</p>
            <p className="text-2xl font-semibold text-hive-navy">
              ${Number(stats.totalSpent || 0).toFixed(2)}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">Expenses added</p>
            <p className="text-2xl font-semibold text-hive-navy">
              {stats.expensesCount}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">You owe</p>
            <p className="text-2xl font-semibold text-hive-danger">
              ${Number(stats.youOwe || 0).toFixed(2)}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">You are owed</p>
            <p className="text-2xl font-semibold text-hive-success">
              ${Number(stats.youAreOwed || 0).toFixed(2)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">
            Roommate preferences
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 md:grid-cols-2">
          <PreferenceBar
            label="Drinking"
            value={prefs.drinking ?? 0}
          />
          <PreferenceBar
            label="Smoking"
            value={prefs.smoking ?? 0}
          />
          <PreferenceBar
            label="Guests over"
            value={prefs.guests ?? 1}
            labels={["Rarely", "Sometimes", "Often"]}
          />
          <PreferenceBar
            label="Noise level"
            value={prefs.noise ?? 1}
            labels={["Quiet", "Normal", "Loud"]}
          />
          <PreferenceBar
            label="Cleanliness"
            value={prefs.cleanliness ?? 1}
            labels={["Low", "Medium", "High"]}
          />
          <PreferenceBar
            label="Sleep schedule"
            value={prefs.sleepSchedule ?? 1}
            labels={["Early", "Normal", "Late"]}
          />
          <PreferenceBar
            label="Study at home"
            value={prefs.studyAtHome ?? 1}
            labels={["Rarely", "Sometimes", "Often"]}
          />
        </CardContent>
      </Card>
    </div>
    </CachedPage>
  );
}
