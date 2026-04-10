import { notFound } from "next/navigation";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseServer } from "@/lib/supabase/server";
import { updateSublet } from "../../actions";
import SubletForm from "@/components/sublet/sublet-form";

export default async function EditSubletPage({ params }) {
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

  if (error || !sublet || sublet.posted_by !== user?.id) {
    notFound();
  }

  const updateSubletWithId = updateSublet.bind(null, id);

  return (
    <PageWrapper title="Edit Sublet">
      <div className="mx-auto max-w-2xl pb-5">
        <Card className="border border-slate-200 shadow-lg">
          <CardContent className="space-y-6 p-6">
            <div>
              <h2 className="text-xl font-semibold text-hive-navy">
                Edit your listing
              </h2>
              <p className="text-sm text-hive-slate">
                Update your sublet details below.
              </p>
            </div>

            <form action={updateSubletWithId} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Title
                </label>
                <input
                  name="title"
                  type="text"
                  defaultValue={sublet.title}
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Monthly Rent ($)
                </label>
                <input
                  name="price"
                  type="number"
                  defaultValue={sublet.price}
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-hive-navy">
                    City
                </label>
                <input
                    name="city"
                    type="text"
                    defaultValue={sublet.city || ""}
                    className="mt-1 w-full rounded-md border border-slate-300 p-2"
                />
             </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-hive-navy">
                    Available From
                  </label>
                  <input
                    name="availableFrom"
                    type="date"
                    defaultValue={sublet.available_from || ""}
                    className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-hive-navy">
                    Available To
                  </label>
                  <input
                    name="availableTo"
                    type="date"
                    defaultValue={sublet.available_to || ""}
                    className="mt-1 w-full rounded-md border border-slate-300 p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={4}
                  defaultValue={sublet.description || ""}
                  className="mt-1 w-full rounded-md border border-slate-300 p-2"
                />
              </div>

              <input
                type="hidden"
                name="imageUrls"
                value={JSON.stringify(sublet.image_urls || [])}
              />

              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="bg-hive-honey px-6 text-white hover:bg-hive-amber"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}