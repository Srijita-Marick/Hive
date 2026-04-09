"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Clock, ThumbsUp, ThumbsDown, X } from "lucide-react";
import { voteSectionDeletion, cancelSectionDeletion } from "@/app/(dashboard)/agreement/actions";

export function DeletionVoteBanner({
  sectionId,
  sectionLabel,
  votes,
  memberCount,
  currentUserId,
  requestedById,
}) {
  const [isLoading, setIsLoading] = useState(false);

  const parsedVotes = Array.isArray(votes)
    ? votes
    : JSON.parse(votes || "[]");

  const approveCount = parsedVotes.filter((v) => v.vote === "approve").length;
  const rejectCount = parsedVotes.filter((v) => v.vote === "reject").length;
  const myVote = parsedVotes.find((v) => v.user_id === currentUserId)?.vote;
  const majority = Math.floor(memberCount / 2) + 1;
  const isRequester = requestedById === currentUserId;

  async function handleVote(vote) {
    setIsLoading(true);
    await voteSectionDeletion(sectionId, vote);
    setIsLoading(false);
  }

  async function handleCancel() {
    setIsLoading(true);
    await cancelSectionDeletion(sectionId);
    setIsLoading(false);
  }

  return (
    <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm space-y-2">
      {/* Top row: icon + text + cancel */}
      <div className="flex items-start gap-2">
        <Clock className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <span className="font-medium text-yellow-800">Pending deletion:</span>
          <span className="text-yellow-700">
            {" "}Needs {majority} approve vote{majority !== 1 ? "s" : ""} to delete. Ties keep the section.
          </span>
          <span className="text-yellow-600">
            {" "}({approveCount} approve · {rejectCount} reject)
          </span>
        </div>
        {isRequester && (
          <button
            onClick={handleCancel}
            disabled={isLoading}
            className="text-yellow-600 hover:text-yellow-800 disabled:opacity-50 shrink-0"
            title="Cancel deletion request"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Vote buttons on their own row so they never overflow */}
      {(myVote !== "approve" || myVote !== "reject") && (
        <div className="flex gap-2 pl-6">
          {myVote !== "approve" && (
            <Button
              size="sm"
              variant="outline"
              disabled={isLoading}
              onClick={() => handleVote("approve")}
              className="h-7 border-green-300 text-green-700 hover:bg-green-50 text-xs"
            >
              <ThumbsUp className="mr-1 h-3 w-3" />
              Approve
            </Button>
          )}
          {myVote !== "reject" && (
            <Button
              size="sm"
              variant="outline"
              disabled={isLoading}
              onClick={() => handleVote("reject")}
              className="h-7 border-red-300 text-red-600 hover:bg-red-50 text-xs"
            >
              <ThumbsDown className="mr-1 h-3 w-3" />
              Reject
            </Button>
          )}
        </div>
      )}
    </div>
  );
}