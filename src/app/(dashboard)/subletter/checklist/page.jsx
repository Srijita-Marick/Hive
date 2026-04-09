import { ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import ChecklistTabs from "@/components/subletter/checklist-tabs";

export default async function SubletterChecklistPage() {
  const supabase = await createSupabaseServer();

  const { data: tasks } = await supabase
    .from("move_out_tasks")
    .select("*, move_out_checklists(release_date), profiles(full_name, email)")
    .order("created_at", { ascending: false });

  const pending = tasks?.filter((task) => task.status === "pending") || [];
  const completed = tasks?.filter((task) => task.status === "completed") || [];

  return (
    <PageWrapper title="Move-Out Checklist">
      <div className="space-y-6">
        {tasks?.length ? (
          <ChecklistTabs pending={pending} completed={completed} />
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <ClipboardList className="h-12 w-12 text-hive-slate" />
              <p className="text-sm text-hive-slate">
                No checklist tasks yet.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </PageWrapper>
  );
}