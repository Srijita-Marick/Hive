"use client";

import Link from "next/link";
import { deleteSubletter } from "@/app/(dashboard)/subletter/actions";
import { Button } from "@/components/ui/button";

export default function SubletterActions({ subletterId }) {
  return (
    <div className="space-y-3">
      <Link href="/subletter/checklist" className="block">
        <Button
          className="w-full bg-stone-100 text-hive-navy hover:bg-stone-200"
          variant="outline"
        >
          Assign Moveout Checklist
        </Button>
      </Link>

      <form action={deleteSubletter.bind(null, subletterId)}>
        <Button
          type="submit"
          variant="outline"
          className="w-full border-red-300 text-red-500 hover:bg-red-50"
        >
          Remove Subletter
        </Button>
      </form>
    </div>
  );
}