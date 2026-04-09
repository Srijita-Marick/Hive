"use client";

import { DeleteRuleButton } from "@/components/agreement/delete-rule-button";

export function RuleCard({ rule, groupId, currentUserId, deleteRequest, members }) {
  const creator = members?.find((m) => m.id === rule.created_by);

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 border border-border rounded-lg bg-white group">
      <p className="text-sm text-hive-navy flex-1">{rule.content}</p>
      <DeleteRuleButton
        ruleId={rule.id}
        ruleContent={rule.content}
        createdBy={rule.created_by}
        creatorName={creator?.full_name ?? "a roommate"}
        currentUserId={currentUserId}
        deleteRequest={deleteRequest ?? null}
      />
    </div>
  );
}