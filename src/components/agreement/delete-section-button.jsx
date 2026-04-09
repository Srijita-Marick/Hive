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
import { requestSectionDeletion } from "@/app/(dashboard)/agreement/actions";

export function DeleteSectionButton({ sectionId, sectionLabel, ruleCount }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRequest() {
    setIsLoading(true);
    setError("");
    const result = await requestSectionDeletion(sectionId);
    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-hive-navy text-white hover:bg-hive-navy/85 gap-1.5"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Delete Section
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-hive-navy">
              Request deletion of &quot;{sectionLabel}&quot;?
            </DialogTitle>
            <DialogDescription className="text-hive-slate pt-1">
              This will start a vote. A majority of group members must approve
              before the section is deleted.
              {ruleCount > 0 && (
                <span className="block mt-1 font-medium text-hive-danger">
                  This section has {ruleCount} rule{ruleCount !== 1 ? "s" : ""} that will also be deleted if approved.
                </span>
              )}
              <span className="block mt-1">
                Ties count as a rejection and the section stays.
              </span>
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
              onClick={handleRequest}
              disabled={isLoading}
            >
              {isLoading ? "Requesting..." : "Start vote"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}