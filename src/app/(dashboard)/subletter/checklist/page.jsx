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
    .select("group_id, full_name, email")
    .eq("id", user.id)
    .single();

  const { data: subletters } = await supabase
    .from("subletters")
    .select("*")
    .eq("primary_tenant_id", user.id)
    .order("created_at", { ascending: false });

  const activeSubletter = subletters?.[0] || null;

  const pending = [];
  const completed = [];

  return (
    <PageWrapper title="Move-Out Checklist">
      <div className="space-y-6">
        <ChecklistHeader
          subletterName={activeSubletter?.full_name || "Subletter"}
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