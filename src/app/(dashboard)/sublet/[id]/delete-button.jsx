"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export default function DeleteButton({ deleteAction, subletId }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      className="border-red-300 text-red-600 hover:bg-red-50"
      onClick={() => {
        const confirmed = window.confirm("Are you sure you want to delete this listing?");
        if (!confirmed) return;

        startTransition(async () => {
          await deleteAction(subletId);
        });
      }}
      disabled={isPending}
    >
      {isPending ? "Deleting..." : "Delete"}
    </Button>
  );
}