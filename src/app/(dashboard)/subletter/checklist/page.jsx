import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import ChecklistHeader from "@/components/subletter/checklist-header";
import ChecklistTabs from "@/components/subletter/checklist-tabs";

export default async function SubletterChecklistPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  const { data: subletters } = await supabase
    .from("subletters")
    .select("*")
    .eq("primary_tenant_id", user.id)
    .order("created_at", { ascending: false });

  const activeSubletter = subletters?.[0];

  const { data: checklist } = await supabase
    .from("move_out_checklists")
    .select("*")
    .eq("subletter_id", activeSubletter?.id)
    .single();

  const { data: tasks } = await supabase
    .from("move_out_tasks")
    .select("*")
    .eq("checklist_id", checklist?.id);

  const pending = tasks?.filter((t) => t.status === "pending") || [];
  const completed = tasks?.filter((t) => t.status === "completed") || [];

  return (
    <PageWrapper title="Move-Out Checklist">
      <div className="space-y-6">
        <ChecklistHeader
          subletterName={activeSubletter?.full_name || "Subletter"}
          checklistId={checklist?.id}
        />

        <ChecklistTabs
          pending={pending}
          completed={completed}
          isPrimaryTenant={true}
        />
      </div>
    </PageWrapper>
  );
}