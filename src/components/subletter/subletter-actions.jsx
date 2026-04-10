"use client";

import Link from "next/link";
import { deleteSubletter } from "@/app/(dashboard)/subletter/actions";
import { Button } from "@/components/ui/button";

export default function SubletterActions({ subletterId, compact = false }) {
  if (compact) {
    return (
      <div className="flex flex-wrap gap-3">
        <Link href="/subletter/checklist">
          <Button
            className="rounded-full bg-hive-honey px-5 text-white hover:bg-hive-amber"
            type="button"
          >
            Assign Checklist
          </Button>
        </Link>

        <form action={deleteSubletter.bind(null, subletterId)}>
          <Button
            type="submit"
            variant="outline"
            className="rounded-full border-red-300 px-5 text-red-500 hover:bg-red-50"
          >
            Remove
          </Button>
        </form>
      </div>
    );
  }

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