import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { deleteSublet } from "../actions";
import ImageCarousel from "@/components/sublet/image-carousel";
import DeleteButton from "@/components/sublet/delete-button";
import { startDirectChatWithUser } from "@/app/(dashboard)/chat/action";

function formatDate(dateString) {
  if (!dateString) return "N/A";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "N/A";

  return new Intl.DateTimeFormat("en-CA", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default async function SubletDetailsPage({ params }) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  const { data: { user },} = await supabase.auth.getUser();

  const { data: sublet, error } = await supabase
    .from("sublets")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !sublet) {
    notFound();
  }

  const isOwner = user?.id === sublet.posted_by;

  const postedByName =
    sublet.posted_by_name ||
    sublet.posted_by_email?.split("@")[0] ||
    "User";

  return (
    <PageWrapper>
      <div className="mx-auto max-w-5xl space-y-8 pb-5">
        <div>
          <Link href="/sublet">
            <Button
              variant="outline"
              className="rounded-full border-slate-200 bg-white/80 backdrop-blur-sm"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Listings
            </Button>
          </Link>
        </div>

        <div className="space-y-8">
          <ImageCarousel
            images={sublet.image_urls || []}
            title={sublet.title}
          />

          <div className="space-y-3">
            <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-hive-navy">
              {sublet.title}
            </h1>
            <p className="text-4xl font-bold text-hive-navy">
              ${sublet.price}
            </p>
          </div>

          <div className="space-y-4">
  <section className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
    <h2 className="text-lg font-semibold text-hive-navy">Description</h2>
    <div className="grid transition-all duration-300 ease-in-out group-hover:grid-rows-[1fr] grid-rows-[0fr]">
      <div className="overflow-hidden">
        <p className="pt-3 text-base leading-relaxed text-slate-700">
          {sublet.description || "No description provided."}
        </p>
      </div>
    </div>
  </section>

  <section className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
    <h2 className="text-lg font-semibold text-hive-navy">Availability</h2>
    <div className="grid transition-all duration-300 ease-in-out group-hover:grid-rows-[1fr] grid-rows-[0fr]">
      <div className="overflow-hidden">
        <p className="pt-3 text-base text-slate-700">
          {formatDate(sublet.available_from)} to {formatDate(sublet.available_to)}
        </p>
      </div>
    </div>
  </section>

  <section className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
    <h2 className="text-lg font-semibold text-hive-navy">City</h2>
    <div className="grid transition-all duration-300 ease-in-out group-hover:grid-rows-[1fr] grid-rows-[0fr]">
      <div className="overflow-hidden">
        <p className="pt-3 text-base text-slate-700">
          {sublet.city || "N/A"}
        </p>
      </div>
    </div>
  </section>

  <section className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
    <h2 className="text-lg font-semibold text-hive-navy">Posted by</h2>
    <div className="grid transition-all duration-300 ease-in-out group-hover:grid-rows-[1fr] grid-rows-[0fr]">
      <div className="overflow-hidden">
        <p className="pt-3 text-base text-slate-700">
          {postedByName}
        </p>
      </div>
    </div>
  </section>
</div>

          {!isOwner && (
            <form action={startDirectChatWithUser.bind(null, sublet.posted_by)}>
              <Button className="rounded-full bg-hive-honey px-6 text-white hover:bg-hive-amber">
                Message Seller
              </Button>
            </form>
          )}

          {isOwner && (
            <div className="flex gap-3 pt-2">
              <Link href={`/sublet/${sublet.id}/edit`}>
                <Button className="rounded-full bg-hive-honey px-6 text-white hover:bg-hive-amber">
                  Edit
                </Button>
              </Link>

              <DeleteButton deleteAction={deleteSublet} subletId={sublet.id} />
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}