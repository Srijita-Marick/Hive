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
import { Trash2, Clock } from "lucide-react";
import { requestRuleDelete, voteRuleDelete } from "@/app/(dashboard)/agreement/actions";

/**
 * Props:
 *  - ruleId          string
 *  - ruleContent     string   — shown in the confirm dialog
 *  - createdBy       string   — user_id of the rule creator
 *  - creatorName     string   — display name of the creator
 *  - currentUserId   string
 *  - deleteRequest   { id, requested_by } | null
 */
export function DeleteRuleButton({
  ruleId,
  ruleContent,
  createdBy,
  creatorName,
  currentUserId,
  deleteRequest,
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const hasPendingRequest = !!deleteRequest;
  const isCreator = currentUserId === createdBy;

  // Only the rule creator and the original requester see the button
  // (everyone in the group sees rules; only relevant parties act on delete)
  const canSeeButton = true; // always shown; action differs by role

  async function handleRequestDelete() {
    setIsLoading(true);
    setError("");
    const result = await requestRuleDelete(ruleId);
    setIsLoading(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  async function handleVote(approved) {
    setIsLoading(true);
    setError("");
    const result = await voteRuleDelete(deleteRequest.id, approved);
    setIsLoading(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`transition-colors shrink-0 ${
          hasPendingRequest
            ? "text-hive-honey hover:text-hive-amber"
            : "text-hive-slate hover:text-hive-danger"
        }`}
        title={hasPendingRequest ? "Awaiting creator approval" : "Delete rule"}
      >
        {hasPendingRequest ? (
          <Clock className="h-3.5 w-3.5" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-hive-navy">
              {hasPendingRequest ? "Deletion awaiting approval" : "Delete rule?"}
            </DialogTitle>
            <DialogDescription className="text-hive-slate pt-1">
              {hasPendingRequest ? (
                isCreator ? (
                  <>
                    A roommate wants to delete this rule. Only you, as the
                    creator, can approve or reject this request.
                  </>
                ) : (
                  <>
                    Waiting for <span className="font-semibold text-hive-navy">{creatorName}</span> to
                    approve this deletion.
                  </>
                )
              ) : isCreator ? (
                "You created this rule. You can delete it directly."
              ) : (
                <>
                  Only <span className="font-semibold text-hive-navy">{creatorName}</span> (the creator)
                  can approve this deletion. A request will be sent to them.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {/* Rule preview */}
          <div className="rounded-lg bg-hive-wax/40 border border-border px-4 py-3">
            <p className="text-sm text-hive-charcoal italic">"{ruleContent}"</p>
          </div>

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
              {hasPendingRequest && !isCreator ? "Close" : "Cancel"}
            </Button>

            {!hasPendingRequest ? (
              <Button
                className="flex-1 bg-hive-danger hover:bg-red-600 text-white"
                onClick={handleRequestDelete}
                disabled={isLoading}
              >
                {isLoading
                  ? isCreator
                    ? "Deleting…"
                    : "Requesting…"
                  : isCreator
                  ? "Delete rule"
                  : "Request deletion"}
              </Button>
            ) : isCreator ? (
              <>
                <Button
                  variant="outline"
                  className="flex-1 border-hive-danger text-hive-danger hover:bg-hive-danger/10"
                  onClick={() => handleVote(false)}
                  disabled={isLoading}
                >
                  Reject
                </Button>
                <Button
                  className="flex-1 bg-hive-danger hover:bg-red-600 text-white"
                  onClick={() => handleVote(true)}
                  disabled={isLoading}
                >
                  {isLoading ? "Approving…" : "Approve delete"}
                </Button>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}