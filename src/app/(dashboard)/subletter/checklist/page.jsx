import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import ChecklistHeader from "@/components/subletter/checklist-header";
import ChecklistTabs from "@/components/subletter/checklist-tabs";

export default async function SubletterChecklistPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: createdSubletters } = await supabase
    .from("subletters")
    .select("*")
    .eq("primary_tenant_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  const { data: joinedSubletter } = await supabase
    .from("subletters")
    .select("*")
    .eq("subletter_id", user.id)
    .maybeSingle();

  const isPrimaryTenant = (createdSubletters?.length || 0) > 0;
  const isSubletter = !!joinedSubletter;

  const activeSubletter = isPrimaryTenant
    ? createdSubletters?.[0] || null
    : joinedSubletter;

  let checklist = null;

  if (activeSubletter) {
    const { data } = await supabase
      .from("move_out_checklists")
      .select("*")
      .eq("subletter_id", activeSubletter.id)
      .maybeSingle();

    checklist = data;
  }

  const { data: tasks } = checklist
    ? await supabase
        .from("move_out_tasks")
        .select("*")
        .eq("checklist_id", checklist.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  const pending = tasks?.filter((t) => t.status === "pending") || [];
  const completed = tasks?.filter((t) => t.status === "completed") || [];

  return (
    <PageWrapper title="Move-Out Checklist">
      <div className="space-y-6 pb-5">
        <ChecklistHeader
          subletterName={activeSubletter?.full_name || "Subletter"}
          checklistId={checklist?.id || null}
          releaseDate={checklist?.release_date || null}
          isPrimaryTenant={isPrimaryTenant}
          subletterRecordId={activeSubletter?.id || null}
        />

        <ChecklistTabs
          pending={pending}
          completed={completed}
          isPrimaryTenant={isPrimaryTenant}
        />
      </div>
    </PageWrapper>
  );
}