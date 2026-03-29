import Link from "next/link";
import { Home } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function SubletPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let sublets = [];

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("group_id")
      .eq("id", user.id)
      .single();

    if (profile?.group_id) {
      const { data } = await supabase
        .from("sublets")
        .select("*")
        .eq("group_id", profile.group_id)
        .order("created_at", { ascending: false });

      sublets = data || [];
    }
  }

  return (
    <PageWrapper title="Sublet">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-hive-navy">
            Available Sublets
          </h2>

          <Link href="/sublet/create">
            <Button className="bg-hive-honey text-white hover:bg-hive-amber">
              Create Sublet
            </Button>
          </Link>
        </div>

        <div className="space-y-3">
          {sublets.length ? (
            sublets.map((s) => (
              <Card key={s.id}>
                <CardContent className="p-4">
                  <h3 className="font-medium text-hive-navy">{s.title}</h3>
                  <p className="text-sm text-hive-slate">${s.price}</p>
                  {s.description && (
                    <p className="text-sm text-hive-slate mt-1">{s.description}</p>
                  )}
                  <p className="text-xs text-hive-slate mt-1">
                    {s.available_from || "N/A"} to {s.available_to || "N/A"}
                  </p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <Home className="h-12 w-12 text-hive-slate" />
                <p className="text-sm text-hive-slate">
                  No sublets available yet.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}