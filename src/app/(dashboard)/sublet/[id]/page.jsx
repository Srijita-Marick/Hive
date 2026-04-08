import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { deleteSublet } from "../actions";
import DeleteButton from "./delete-button";
import ImageCarousel from "./image-carousel";

export default async function SubletDetailsPage({ params }) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: sublet, error } = await supabase
    .from("sublets")
    .select("*")
    .eq("id", id)
    .single();

  console.log("DETAIL SUBLET:", sublet, error);

  if (error || !sublet) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", sublet.posted_by)
    .single();

  const isOwner = user?.id === sublet.posted_by;

  return (
    <PageWrapper title="Sublet Details">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link href="/sublet">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Listings
            </Button>
          </Link>
        </div>

        <Card className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <CardContent className="space-y-6 p-6">
            <ImageCarousel
              images={sublet.image_urls || []}
              title={sublet.title}
            />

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
                City
              </h2>
              <p className="mt-1 text-sm text-hive-slate">
                {sublet.city || "N/A"}
              </p>
            </div>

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
                {profile?.full_name || profile?.email || "Unknown user"}
              </p>
            </div>

            {isOwner && (
              <div className="flex gap-3 pt-2">
                <Link href={`/sublet/${sublet.id}/edit`}>
                  <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                    Edit
                  </Button>
                </Link>

                <DeleteButton deleteAction={deleteSublet} subletId={sublet.id} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}