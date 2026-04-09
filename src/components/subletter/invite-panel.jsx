"use client";

import { createSubletter } from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function InvitePanel() {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div>
          <h2 className="text-xl font-semibold text-hive-navy">
            Add a subletter
          </h2>
          <p className="text-sm text-hive-slate">
            Add a subletter and manage their move-out checklist.
          </p>
        </div>

        <form action={createSubletter} className="grid gap-4 md:grid-cols-3">
          <input
            name="fullName"
            type="text"
            placeholder="Full name"
            className="rounded-md border border-slate-300 p-2"
          />
          <input
            name="email"
            type="email"
            placeholder="Email (optional)"
            className="rounded-md border border-slate-300 p-2"
          />
          <Button className="bg-hive-honey text-white hover:bg-hive-amber">
            Add Subletter
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}