"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";
import { deleteSection } from "@/app/(dashboard)/agreement/actions";

export function DeleteSectionButton({ sectionId, sectionLabel, ruleCount }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setIsLoading(true);
    setError("");

    const result = await deleteSection(sectionId);

    setIsLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setOpen(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-hive-slate hover:text-hive-danger transition-colors"
        title="Delete section"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-hive-navy">
              Delete &quot;{sectionLabel}&quot;?
            </DialogTitle>
            <DialogDescription className="text-hive-slate pt-1">
              This will permanently delete this section
              {ruleCount > 0 && (
                <span className="font-semibold text-hive-danger">
                  {" "}and all {ruleCount} rule{ruleCount !== 1 ? "s" : ""} inside it
                </span>
              )}
              . This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-hive-danger hover:bg-red-600 text-white"
              onClick={handleDelete}
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Yes, delete it"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}