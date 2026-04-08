import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function SubletDetailsPage({ params }) {
  const supabase = await createSupabaseServer();

  const { data: sublet, error } = await supabase
    .from("sublets")
    .select(`
      *,
      profiles!sublets_posted_by_fkey (
        full_name,
        email
      )
    `)
    .eq("id", params.id)
    .single();

  if (error || !sublet) {
    notFound();
  }

  return (
    <PageWrapper title="Sublet Details">
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <CardContent className="space-y-6 p-6">
            {sublet.image_urls?.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {sublet.image_urls.map((url, index) => (
                  <img
                    key={index}
                    src={url}
                    alt={`${sublet.title} ${index + 1}`}
                    className="h-72 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            )}

            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-hive-navy">
                {sublet.title}
              </h1>
              <p className="text-2xl font-semibold text-hive-navy">
                ${sublet.price}
              </p>
            </div>

            {sublet.description && (
              <div>
                <h2 className="text-lg font-semibold text-hive-navy">
                  Description
                </h2>
                <p className="mt-1 text-sm text-hive-slate">
                  {sublet.description}
                </p>
              </div>
            )}

            <div>
              <h2 className="text-lg font-semibold text-hive-navy">
                Availability
              </h2>
              <p className="mt-1 text-sm text-hive-slate">
                {sublet.available_from || "N/A"} to {sublet.available_to || "N/A"}
              </p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-hive-navy">
                Posted by
              </h2>
              <p className="mt-1 text-sm text-hive-slate">
                {sublet.profiles?.full_name || sublet.profiles?.email || "Unknown user"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}