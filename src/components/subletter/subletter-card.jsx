"use client";

import Link from "next/link";
import { deleteSubletter } from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SubletterCard({ subletter }) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div>
          <h3 className="text-lg font-semibold text-hive-navy">
            {subletter.full_name}
          </h3>
          <p className="text-sm text-hive-slate">
            {subletter.email || "No email provided"}
          </p>
          <p className="text-xs text-hive-slate">
            Invite code: {subletter.invite_code}
          </p>
        </div>

        <div className="flex gap-2">
          <Link href="/subletter/checklist">
            <Button className="bg-hive-honey text-white hover:bg-hive-amber">
              View Checklist
            </Button>
          </Link>

          <form action={deleteSubletter.bind(null, subletter.id)}>
            <Button type="submit" variant="outline">
              Remove
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}