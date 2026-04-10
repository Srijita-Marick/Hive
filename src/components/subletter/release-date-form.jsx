"use client";

import { updateReleaseDate } from "@/app/(dashboard)/subletter/actions";
import { Button } from "@/components/ui/button";

export default function ReleaseDateForm({ checklistId }) {
  if (!checklistId) return null;

  return (
    <form action={updateReleaseDate} className="flex flex-wrap gap-2">
      <input type="hidden" name="checklistId" value={checklistId} />
      <input
        name="releaseDate"
        type="date"
        className="rounded-md border border-slate-300 p-2"
      />
      <Button variant="outline" className="border-slate-300 text-hive-navy">
        Save Release Date
      </Button>
    </form>
  );
}