import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { createSupabaseServer } from "@/lib/supabase/server";
import SubletCard from "./sublet-card";

export default async function SubletPage({ searchParams }) {
  const supabase = await createSupabaseServer();
  const params = await searchParams;

  const city = params?.city?.trim() || "";

  let query = supabase
    .from("sublets")
    .select("*")
    .order("created_at", { ascending: false });

  if (city) {
    query = query.ilike("city", `%${city}%`);
  }

  const { data: sublets } = await query;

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

        <Card>
          <CardContent className="p-4">
            <form className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  City
                </label>
                <input
                  name="city"
                  type="text"
                  defaultValue={params?.city || ""}
                  placeholder="e.g. Calgary"
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                />
              </div>

              <div className="flex items-end gap-2">
                <Button
                  type="submit"
                  className="bg-hive-honey text-white hover:bg-hive-amber"
                >
                  Apply Filter
                </Button>

                <Link href="/sublet">
                  <Button type="button" variant="outline">
                    Clear
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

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
                No sublets found for this city.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </PageWrapper>
  );
}