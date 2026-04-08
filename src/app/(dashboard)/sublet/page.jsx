import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import SubletCard from "./sublet-card";

export default async function SubletPage() {
  const supabase = await createSupabaseServer();

  const { data: sublets, error } = await supabase
    .from("sublets")
    .select("*")
    .order("created_at", { ascending: false });

  console.log("SUBLETS PAGE DATA:", { sublets, error });

  return (
    <PageWrapper title="Sublet">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-hive-navy">
            Available Sublets
          </h2>

          <Link href="/sublet/create">
            <Button className="bg-hive-honey text-white hover:bg-hive-amber">
              Create Sublet
            </Button>
          </Link>
        </div>

        {sublets?.length ? (
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {sublets.map((sublet) => (
              <SubletCard key={sublet.id} sublet={sublet} />
            ))}
          </div>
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
    </PageWrapper>
  );
}