import Link from "next/link";
import { Home } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageWrapper } from "@/components/layout/page-wrapper";

export default function SubletPage() {
  const sublets = [
    { id: 1, title: "Room near campus", price: 500 },
    { id: 2, title: "Downtown apartment", price: 800 },
  ];

  return (
    <PageWrapper title="Sublet">
      <div className="space-y-6">

        {/* Header */}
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

        {/* Sublet List */}
        <div className="space-y-3">
          {sublets.length ? (
            sublets.map((s) => (
              <Card key={s.id}>
                <CardContent className="p-4">
                  <h3 className="font-medium text-hive-navy">{s.title}</h3>
                  <p className="text-sm text-hive-slate">${s.price}</p>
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