import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { ChoreCard } from "@/components/chores/chore-card";
import { ChoreForm } from "@/components/chores/chore-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
        <p className="text-hive-slate">Join a group to start managing chores.</p>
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
    <PageWrapper title="Chores">
      <div className="space-y-6">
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
  );
}
