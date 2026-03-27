import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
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

  if (!profile?.group_id) {
    return (
      <PageWrapper>
        <GroupNoMembership error={params?.error} />
      </PageWrapper>
    );
  }

  const { data: group } = await supabase
    .from("groups")
    .select("*")
    .eq("id", profile.group_id)
    .single();

  const { data: members } = await supabase
    .from("group_members")
    .select("*, profiles(id, email, full_name, avatar_url)")
    .eq("group_id", profile.group_id);

  const currentMember = members?.find((m) => m.user_id === user.id);

  return (
    <PageWrapper>
      <GroupDetails
        group={group}
        members={members || []}
        currentUserId={user.id}
        isAdmin={currentMember?.role === "admin"}
      />
    </PageWrapper>
  );
}
