"use client";

import { createSublet } from "../actions";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function CreateSubletPage() {
  return (
    <PageWrapper title="Create Sublet">
      <div className="mx-auto max-w-2xl">
        <Card className="border border-slate-200 shadow-lg">
          <CardContent className="space-y-6 p-6">
            <div>
              <h2 className="text-xl font-semibold text-hive-navy">
                List your space
              </h2>
              <p className="text-sm text-hive-slate">
                Add details so others can easily view your sublet listing.
              </p>
            </div>

            <form action={createSublet} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Title
                </label>
                <input
                  name="title"
                  type="text"
                  placeholder="e.g. Cozy room near campus"
                  className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Monthly Rent ($)
                </label>
                <input
                  name="price"
                  type="number"
                  placeholder="Enter amount"
                  className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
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
                    className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-hive-navy">
                    Available To
                  </label>
                  <input
                    name="availableTo"
                    type="date"
                    className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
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
                  placeholder="Describe the space, amenities, location..."
                  className="mt-1 w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-hive-honey"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-hive-navy">
                  Upload Images
                </label>
                <div className="mt-1 rounded-md border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <input
    
                    type="file"
                    multiple
                    accept="image/*"
                    className="block w-full text-sm text-hive-slate file:mr-4 file:rounded-md file:border-0 file:bg-hive-honey file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-hive-amber"
                  />
                  <p className="mt-2 text-xs text-hive-slate">
                    Add one or more photos of the space
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="bg-hive-honey px-6 text-white hover:bg-hive-amber"
                >
                  Create Listing
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}