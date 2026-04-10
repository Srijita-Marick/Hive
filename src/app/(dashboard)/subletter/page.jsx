import Link from "next/link";
import { Users, ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import InvitePanel from "@/components/subletter/invite-panel";
import SubletterList from "@/components/subletter/subletter-list";
import PrimaryTenantCard from "@/components/subletter/primary-tenant-card";
import { ROUTES } from "@/lib/constants";

function PersonCard({ title, fullName, email, fallbackLetter = "U" }) {
  const letter = (fullName || email || fallbackLetter).charAt(0).toUpperCase();

  return (
    <Card className="inline-block rounded-3xl border border-slate-200 bg-white shadow-sm">
      <CardContent className="space-y-4 p-5 pr-8">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-hive-navy">
          {title}
        </h2>

        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-base font-semibold text-hive-navy">
            {letter}
          </div>

          <div>
            <p className="text-base font-semibold text-hive-navy">
              {fullName || "Unknown user"}
            </p>
            <p className="text-sm text-hive-slate">{email || ""}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function SubletterPage({ searchParams }) {
  const supabase = await createSupabaseServer();
  const params = await searchParams;
  const inviteFromUrl = params?.invite || "";

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id, full_name, email")
    .eq("id", user.id)
    .single();

  const { data: createdSubletters } = await supabase
    .from("subletters")
    .select("*")
    .eq("primary_tenant_id", user.id)
    .order("created_at", { ascending: false });

  const activeSubletter =
    createdSubletters?.find((s) => s.status === "active") || null;

  const { data: joinedSubletter } = await supabase
    .from("subletters")
    .select("*")
    .eq("subletter_id", user.id)
    .maybeSingle();

  const isPrimaryTenant = (createdSubletters?.length || 0) > 0;
  const isSubletter = !!joinedSubletter;

  if (!profile?.group_id && !isSubletter && !isPrimaryTenant) {
    return (
      <PageWrapper>
        <div className="space-y-6 pb-5">
          <InvitePanel
            latestSubletter={null}
            canInvite={false}
            inviteCodeFromUrl={inviteFromUrl}
          />

          <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
              <Users className="h-12 w-12 text-hive-slate" />
              <h2 className="text-lg font-semibold text-hive-navy">
                No group yet
              </h2>
              <p className="text-sm text-hive-slate">
                Join a group to create subletter invites, or use an invite code
                to join as a subletter.
              </p>
              <Link href={ROUTES.GROUP}>
                <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                  Set up your group
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </PageWrapper>
    );
  }

  if (isSubletter) {
    const { data: primaryTenantProfile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", joinedSubletter.primary_tenant_id)
      .maybeSingle();

    return (
      <PageWrapper>
        <div className="inline-flex flex-col space-y-6 pb-5">
          <PersonCard
            title="Primary Tenant"
            fullName={primaryTenantProfile?.full_name}
            email={primaryTenantProfile?.email}
            fallbackLetter="P"
          />

          <PersonCard
            title="Subletter"
            fullName={profile?.full_name}
            email={profile?.email}
            fallbackLetter="S"
          />

          <Card className="inline-block rounded-3xl border border-slate-200 bg-white shadow-sm">
            <CardContent className="p-5">
              <Link href="/subletter/checklist">
                <Button className="rounded-full bg-hive-honey px-6 text-white hover:bg-hive-amber">
                  <ClipboardList className="mr-2 h-4 w-4" />
                  View Move-Out Checklist
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="space-y-6 pb-5">
        <InvitePanel
          latestSubletter={activeSubletter || createdSubletters?.[0] || null}
          canInvite={true}
          inviteCodeFromUrl={inviteFromUrl}
        />

        <div className="inline-flex flex-col space-y-8">
          <PrimaryTenantCard
            fullName={profile?.full_name || "Primary Tenant"}
            email={profile?.email}
          />

          <SubletterList
            subletters={(createdSubletters || []).filter(
              (s) => s.status === "active"
            )}
          />
        </div>
      </div>
    </PageWrapper>
  );
}