import Link from "next/link";
import { DollarSign, CheckSquare, Calendar, Users, ListTodo } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {eventOccurrences, groupEventsByDay} from "@/app/(dashboard)/calendar/util_functions";
import { Button } from "@/components/ui/button";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";
import { CachedPage } from "@/components/providers/cached-page";

export default async function HomePage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, group_id")
    .eq("id", user.id)
    .single();

  const greeting = profile?.full_name
    ? `Welcome, ${profile.full_name}`
    : "Welcome";

  if (!profile?.group_id) {
    return (
      <PageWrapper title={greeting}>
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <Users className="h-12 w-12 text-hive-slate" />
            <h2 className="text-lg font-semibold text-hive-navy">No group yet</h2>
            <p className="text-sm text-hive-slate">
              Create a new group or join an existing one to get started.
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

  const { data: recentExpenses } = await supabase
    .from("expenses")
    .select("id, description, amount, category, created_at")
    .eq("group_id", profile.group_id)
    .order("created_at", { ascending: false })
    .limit(3);

  const { data: myUnsettledSplits } = await supabase
    .from("expense_splits")
    .select("amount, settled_amount, expense_id, expenses!inner(paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id);

  const youOwe = (myUnsettledSplits || [])
    .filter((s) => s.expenses.paid_by !== user.id)
    .reduce(
      (sum, s) => sum + (Number(s.amount || 0) - Number(s.settled_amount || 0)),
      0
    );

  const { data: othersUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, settled_amount, user_id, expense_id, expenses!inner(paid_by, group_id)")
    .eq("expenses.paid_by", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", profile.group_id)
    .neq("user_id", user.id);

  const youAreOwed = (othersUnsettled || [])
    .reduce(
      (sum, s) => sum + (Number(s.amount || 0) - Number(s.settled_amount || 0)),
      0
    );

  const { data: upcomingChores } = await supabase
    .from("chores")
    .select("id, title, status, due_date")
    .eq("group_id", profile.group_id)
    .neq("status", "completed")
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(3);
  const {data: sharedwith} = await supabase
  .from("shopping_item_visibility")
    .select("item_id, user_id")
    .eq("user_id", user.id);
  const sharedIds = sharedwith.map(row => row.item_id);
  const { data: upcomingItems } = await supabase
  .from("shopping_items")
  .select("*")
  .in("id", sharedIds)
  .order("created_at", { ascending: true })
  .limit(3);

  const { data: events } = await supabase
  .from("calendar_events")
  .select("*")
  .eq("group_id", profile.group_id);

const occurrences = [];
const currentDate = new Date();
currentDate.setHours(0, 0, 0, 0);
const todayStr = new Date().toLocaleDateString("en-CA"); 
events.forEach(event => {
  occurrences.push(...eventOccurrences(event, currentDate.getMonth(), currentDate.getFullYear()));
});
const eventsByDay = groupEventsByDay(
  events,
  currentDate.getMonth(),
  currentDate.getFullYear()
);

const upcomingEvents = Object.entries(eventsByDay)
  .flatMap(([date, dayEvents]) =>
    dayEvents.map(e => ({
      ...e,
      occurrenceDate: date,
    }))
  )
  .filter(e => e.occurrenceDate >= todayStr)
  .sort((a, b) => new Date(a.occurrenceDate) - new Date(b.occurrenceDate))
  .slice(0, 3);
  const cacheData = { youOwe, youAreOwed, recentExpenses, upcomingChores, upcomingItems, upcomingEvents };

  return (
    <CachedPage cacheKey="home" data={cacheData}>
    <PageWrapper title={greeting}>
      <div className="space-y-6 mb-4 pb-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <span className="text-sm text-hive-slate">You owe</span>
              <span className="text-lg font-semibold text-hive-danger">
                ${youOwe.toFixed(2)}
              </span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <span className="text-sm text-hive-slate">You are owed</span>
              <span className="text-lg font-semibold text-hive-success">
                ${youAreOwed.toFixed(2)}
              </span>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-serif text-hive-navy">
              <DollarSign className="mr-1 inline h-4 w-4" />
              Recent Expenses
            </CardTitle>
            <Link href={ROUTES.EXPENSES} className="text-sm text-hive-honey hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentExpenses?.length ? (
              <ul className="space-y-2">
                {recentExpenses.map((e) => (
                  <li key={e.id} className="flex items-center justify-between text-sm">
                    <span className="text-hive-navy">{e.description}</span>
                    <span className="font-medium">${Number(e.amount).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-hive-slate">No expenses yet</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-serif text-hive-navy">
              <ListTodo className="mr-1 inline h-4 w-4" />
              Items To Buy
            </CardTitle>
            <Link href={ROUTES.SHOPPING} className="text-sm text-hive-honey hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingItems?.length ? (
              <ul className="space-y-2">
                {upcomingItems.map((i) => (
                  <li key={i.id} className="flex items-center justify-between text-sm">
                    <span className="text-hive-navy">{i.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-hive-slate">No items to buy</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-serif text-hive-navy">
              <CheckSquare className="mr-1 inline h-4 w-4" />
              Upcoming Chores
            </CardTitle>
            <Link href={ROUTES.CHORES} className="text-sm text-hive-honey hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingChores?.length ? (
              <ul className="space-y-2">
                {upcomingChores.map((c) => (
                  <li key={c.id} className="flex items-center justify-between text-sm">
                    <span className="text-hive-navy">{c.title}</span>
                    <span className="text-xs text-hive-slate">
                      {c.due_date || "No due date"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-hive-slate">No pending chores</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-serif text-hive-navy">
              <Calendar className="mr-1 inline h-4 w-4" />
              Upcoming {currentDate.toLocaleString("default", { month: "long" })} Events
            </CardTitle>
            <Link href={ROUTES.CALENDAR} className="text-sm text-hive-honey hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length ? (
              <ul className="space-y-2">
                {upcomingEvents.map((e) => (
                  <li key={`${e.id}-${e.occurrenceDate}`} className="flex items-center justify-between text-sm">
                    <span className="text-hive-navy truncate min-w-0 flex-1">{e.name}</span>
                    <span className="text-xs text-hive-slate">
                      Start Date: {e.start_date}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-hive-slate">No pending chores</p>
            )}
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
    </CachedPage>
  );
}
