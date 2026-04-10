import Link from "next/link";
import { CheckSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { ChoreCard } from "@/components/chores/chore-card";
import { ChoreForm } from "@/components/chores/chore-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROUTES } from "@/lib/constants";
import { CachedPage } from "@/components/providers/cached-page";

export default async function ChoresPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) {
    return (
      <PageWrapper title="Chores">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <CheckSquare className="h-12 w-12 text-hive-slate" />
            <h2 className="text-lg font-semibold text-hive-navy">No group yet</h2>
            <p className="text-sm text-hive-slate">
              Join a group to start managing chores.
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

  const { data: chores } = await supabase
    .from("chores")
    .select("*, assigned_profile:profiles!chores_assigned_to_fkey(full_name, email)")
    .eq("group_id", profile.group_id)
    .order("created_at", { ascending: false });

  const { data: members } = await supabase
    .from("group_members")
    .select("user_id, profiles(full_name, email)")
    .eq("group_id", profile.group_id);

  const pending = chores?.filter((c) => c.status === "pending") || [];
  const inProgress = chores?.filter((c) => c.status === "in_progress") || [];
  const completed = chores?.filter((c) => c.status === "completed") || [];

  return (
    <CachedPage cacheKey="chores" data={{ chores, members }}>
      <PageWrapper title="Chores">
        <div className="space-y-6 pb-5">
        <div className="flex justify-end">
          <ChoreForm members={members || []} />
        </div>
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress ({inProgress.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
          </TabsList>
          {[
            { value: "pending", items: pending },
            { value: "in_progress", items: inProgress },
            { value: "completed", items: completed },
          ].map(({ value, items }) => (
            <TabsContent key={value} value={value} className="space-y-3">
              {items.length ? (
                items.map((c) => <ChoreCard key={c.id} chore={c} currentUserId={user.id} />)
              ) : (
                <p className="text-sm text-hive-slate">No chores here.</p>
              )}
            </TabsContent>
          ))}
        </Tabs>
        </div>
      </PageWrapper>
    </CachedPage>
  );
}
