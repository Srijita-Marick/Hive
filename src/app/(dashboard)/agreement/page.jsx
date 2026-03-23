import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";

export default async function RoommateAgreementPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) {
    return (
      <PageWrapper title="Roommate Agreement">
        <p className="text-hive-slate">Join a group to view your roommate agreement.</p>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Roommate Agreement">
      <p className="text-hive-slate">Coming soon.</p>
    </PageWrapper>
  );
}