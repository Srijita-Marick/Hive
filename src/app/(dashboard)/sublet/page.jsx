import Link from "next/link";
import { Home, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { CachedPage } from "@/components/providers/cached-page";
import { createSupabaseServer } from "@/lib/supabase/server";
import SubletCard from "@/components/sublet/sublet-card";

export default async function SubletPage({ searchParams }) {
  const supabase = await createSupabaseServer();
  const params = await searchParams;

  const city = params?.city?.trim() || "";

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("sublets")
    .select("*")
    .order("created_at", { ascending: false });

  if (city) {
    query = query.ilike("city", `%${city}%`);
  }

  const { data: sublets } = await query;

  const mySublets =
    (sublets || []).filter((sublet) => sublet.posted_by === user?.id) || [];

  const otherSublets =
    (sublets || []).filter((sublet) => sublet.posted_by !== user?.id) || [];

  return (
    <CachedPage cacheKey="sublet" data={{ sublets }}>
      <PageWrapper>
        <div className="space-y-8 pb-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-hive-navy md:text-4xl">
                Find your next place
              </h1>
              <p className="mt-2 text-base text-slate-500">
                Browse available sublets by city.
              </p>
            </div>

            <Link href="/sublet/create">
              <Button className="rounded-full bg-hive-honey px-6 py-6 text-lg text-white hover:bg-hive-amber">
                Create Sublet
              </Button>
            </Link>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-md">
            <form className="flex flex-col gap-4 md:flex-row md:items-end">
              <div className="flex-1">
                <label className="mb-3 block text-lg font-semibold text-hive-navy">
                  City
                </label>
                <div className="relative">
                  <MapPin className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    name="city"
                    type="text"
                    defaultValue={params?.city || ""}
                    placeholder="Search by city, e.g. Calgary"
                    className="w-full rounded-full border border-slate-200 bg-white py-4 pl-14 pr-4 text-lg outline-none transition focus:border-hive-honey"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  className="rounded-full bg-hive-honey px-6 py-4 text-lg text-white hover:bg-hive-amber"
                >
                  Apply
                </Button>

                <Link href="/sublet">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full border-slate-200 px-6 py-4 text-lg"
                  >
                    Clear
                  </Button>
                </Link>
              </div>
            </form>
          </div>

          {mySublets.length > 0 && (
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold tracking-tight text-hive-navy">
                  My Listings
                </h2>
                <p className="text-sm text-slate-500">
                  Manage the sublets you have posted.
                </p>
              </div>

              <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {mySublets.map((sublet) => (
                  <SubletCard key={sublet.id} sublet={sublet} />
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-hive-navy">
                {mySublets.length > 0 ? "All Listings" : "Available Listings"}
              </h2>
              <p className="text-sm text-slate-500">
                Explore sublets posted by other users.
              </p>
            </div>

            {otherSublets.length > 0 || mySublets.length === 0 ? (
              <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {(mySublets.length > 0 ? otherSublets : sublets || []).map((sublet) => (
                  <SubletCard key={sublet.id} sublet={sublet} />
                ))}
              </div>
            ) : (
              <Card className="rounded-3xl border-0 bg-white shadow-sm">
                <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                  <Home className="h-10 w-10 text-slate-400" />
                  <div>
                    <p className="font-medium text-hive-navy">
                      No other sublets found
                    </p>
                    <p className="text-sm text-slate-500">
                      Try a different city or clear the filter.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </PageWrapper>
    </CachedPage>
  );
}