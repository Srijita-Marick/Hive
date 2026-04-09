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
import { Trash2, Clock, CheckCircle2, XCircle } from "lucide-react";
import { requestSectionDelete, voteSectionDelete } from "@/app/(dashboard)/agreement/actions";

/**
 *  - sectionId       string
 *  - sectionLabel    string
 *  - ruleCount       number
 *  - members         Array<{ id, full_name }>
 *  - currentUserId   string
 *  - deleteRequest   { id, requested_by } | null   — pending request if any
 *  - votes           Array<{ user_id, approved }>  — votes for that request
 */
export function DeleteSectionButton({
  sectionId,
  sectionLabel,
  ruleCount,
  members,
  currentUserId,
  deleteRequest,
  votes,
}) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const hasPendingRequest = !!deleteRequest;

  // Who has approved so far
  const approvedUserIds = new Set(
    (votes ?? []).filter((v) => v.approved).map((v) => v.user_id)
  );
  const currentUserVoted = votes?.some((v) => v.user_id === currentUserId);
  const currentUserApproved = approvedUserIds.has(currentUserId);
  const approvedCount = approvedUserIds.size;
  const totalMembers = members.length;

  async function handleRequestDelete() {
    setIsLoading(true);
    setError("");
    const result = await requestSectionDelete(sectionId);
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
    const result = await voteSectionDelete(deleteRequest.id, approved);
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
        className={`transition-colors ${
          hasPendingRequest
            ? "text-hive-honey hover:text-hive-amber"
            : "text-hive-slate hover:text-hive-danger"
        }`}
        title={hasPendingRequest ? "Pending deletion approval" : "Delete section"}
      >
        {hasPendingRequest ? (
          <Clock className="h-4 w-4" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-hive-navy">
              {hasPendingRequest
                ? `Deletion pending: "${sectionLabel}"`
                : `Delete "${sectionLabel}"?`}
            </DialogTitle>
            <DialogDescription className="text-hive-slate pt-1">
              {hasPendingRequest ? (
                <>
                  Every member must approve before this section is deleted.
                  {ruleCount > 0 && (
                    <span className="font-semibold text-hive-danger">
                      {" "}
                      It contains {ruleCount} rule{ruleCount !== 1 ? "s" : ""} that will also be removed.
                    </span>
                  )}
                </>
              ) : (
                <>
                  All {totalMembers} member{totalMembers !== 1 ? "s" : ""} must
                  approve this deletion.
                  {ruleCount > 0 && (
                    <span className="font-semibold text-hive-danger">
                      {" "}
                      This will also remove {ruleCount} rule
                      {ruleCount !== 1 ? "s" : ""}.
                    </span>
                  )}
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}

          {/* Approval progress */}
          {hasPendingRequest && (
            <div className="space-y-2 py-1">
              <p className="text-xs font-medium text-hive-slate uppercase tracking-wide">
                Approvals ({approvedCount}/{totalMembers})
              </p>
              <div className="space-y-1.5">
                {members.map((m) => {
                  const approved = approvedUserIds.has(m.id);
                  const voted = votes?.some((v) => v.user_id === m.id);
                  return (
                    <div
                      key={m.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      {approved ? (
                        <CheckCircle2 className="h-4 w-4 text-hive-success shrink-0" />
                      ) : voted ? (
                        <XCircle className="h-4 w-4 text-hive-danger shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-hive-slate shrink-0" />
                      )}
                      <span
                        className={
                          approved
                            ? "text-hive-charcoal"
                            : "text-hive-slate"
                        }
                      >
                        {m.full_name}
                        {m.id === currentUserId && " (you)"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Close
            </Button>

            {!hasPendingRequest ? (
              /* Initiate the delete request */
              <Button
                className="flex-1 bg-hive-danger hover:bg-red-600 text-white"
                onClick={handleRequestDelete}
                disabled={isLoading}
              >
                {isLoading ? "Requesting…" : "Request deletion"}
              </Button>
            ) : !currentUserApproved ? (
              /* Current user hasn't voted yet */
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
                  {isLoading ? "Approving…" : "Approve"}
                </Button>
              </>
            ) : (
              /* Already voted */
              <p className="flex-1 text-center text-sm text-hive-slate self-center">
                You've approved — waiting on others.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}