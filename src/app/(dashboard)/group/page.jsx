import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { CachedPage } from "@/components/providers/cached-page";
import { GroupNoMembership } from "./group-no-membership";
import { GroupDetails } from "./group-details";

export default async function GroupPage({ searchParams }) {
  const params = await searchParams;
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <PageWrapper><p className="text-sm text-hive-slate">Not signed in.</p></PageWrapper>;

    const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  let groupId = profile?.group_id || null;

  if (!groupId) {
    const { data: membership } = await supabase
      .from("group_members")
      .select("group_id")
      .eq("user_id", user.id)
      .maybeSingle();

    groupId = membership?.group_id || null;
  }

  if (!groupId) {
    return (
      <PageWrapper>
        <GroupNoMembership error={params?.error} />
      </PageWrapper>
    );
  }

  const { data: group } = await supabase
    .from("groups")
    .select("*")
    .eq("id", groupId)
    .single();

  if (!group) {
    return (
      <PageWrapper>
        <GroupNoMembership />
      </PageWrapper>
    );
  }

    const { data: members } = await supabase
  .from("group_members")
  .select(`
    *,
    profiles!group_members_user_id_fkey (
      id,
      email,
      full_name,
      avatar_url
    )
  `)
  .eq("group_id", groupId);
  const membersList = members ?? [];
  const currentMembership = membersList.find((m) => m.user_id === user.id);
  const isAdmin = currentMembership?.role === "admin";

  const { data: myUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, expenses!inner(paid_by, group_id)")
    .eq("user_id", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", group.id);

  const youOwe = (myUnsettled || [])
    .filter((s) => s.expenses.paid_by !== user.id)
    .reduce((sum, s) => sum + Number(s.amount || 0), 0);

  const { data: othersUnsettled } = await supabase
    .from("expense_splits")
    .select("amount, expenses!inner(paid_by, group_id)")
    .eq("expenses.paid_by", user.id)
    .eq("is_settled", false)
    .eq("expenses.group_id", group.id)
    .neq("user_id", user.id);

  const youAreOwed = (othersUnsettled || [])
    .reduce((sum, s) => sum + Number(s.amount || 0), 0);

    return (
    <PageWrapper className="pb-5" title="Group">
      <GroupDetails
        group={group}
        members={membersList}
        currentUserId={user.id}
        isAdmin={isAdmin}
        youOwe={youOwe}
        youAreOwed={youAreOwed}
      />
    </PageWrapper>
  );
}
