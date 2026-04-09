import Link from "next/link";
import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import InvitePanel from "@/components/subletter/invite-panel";
import SubletterList from "@/components/subletter/subletter-list";
import PrimaryTenantCard from "@/components/subletter/primary-tenant-card";
import { ROUTES } from "@/lib/constants";

export default async function SubletterPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile?.group_id) {
    return (
      <PageWrapper title="Subletter">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <Users className="h-12 w-12 text-hive-slate" />
            <h2 className="text-lg font-semibold text-hive-navy">No group yet</h2>
            <p className="text-sm text-hive-slate">
              Join a group before managing subletters.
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

  const { data: group } = await supabase
    .from("groups")
    .select("name")
    .eq("id", profile.group_id)
    .single();

  const { data: subletters } = await supabase
    .from("subletters")
    .select("*")
    .eq("group_id", profile.group_id)
    .order("created_at", { ascending: false });

  return (
    <PageWrapper title="Subletter">
      <div className="space-y-6">
        <InvitePanel
          latestSubletter={subletters?.[0] || null}
          groupName={group?.name || "your group"}
          inviterName={profile.full_name || profile.email || "A roommate"}
        />

        <PrimaryTenantCard
          fullName={profile.full_name || "Primary Tenant"}
          email={profile.email}
        />

        <SubletterList subletters={subletters || []} />
      </div>
    </PageWrapper>
  );
}