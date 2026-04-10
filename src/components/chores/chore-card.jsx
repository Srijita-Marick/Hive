"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Play, CheckCircle } from "lucide-react";
import { updateChore, deleteChore } from "@/app/(dashboard)/chores/actions";
import { CHORE_STATUS } from "@/lib/constants";
import { format, parseISO } from "date-fns";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
};

const STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

export function ChoreCard({ chore, currentUserId }) {
  const isCreator = chore.created_by === currentUserId;
  const assigneeName = chore.assigned_profile?.full_name || chore.assigned_profile?.email || "Unassigned";

  async function handleStatusChange(newStatus) {
    await updateChore(chore.id, { status: newStatus });
  }

  async function handleDelete() {
    await deleteChore(chore.id);
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-hive-navy">{chore.title}</span>
              <Badge className={STATUS_COLORS[chore.status]}>
                {STATUS_LABELS[chore.status]}
              </Badge>
            </div>
            {chore.description && (
              <p className="mt-1 text-sm text-hive-slate">{chore.description}</p>
            )}
            <p className="mt-1 text-xs text-hive-slate">
              Assigned to: {assigneeName}
              {chore.due_date && ` · Due ${format(parseISO(chore.due_date), "MMM d")}`}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {chore.status === CHORE_STATUS.PENDING && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleStatusChange(CHORE_STATUS.IN_PROGRESS)}
                className="h-8 w-8 text-hive-info"
                title="Start"
              >
                <Play className="h-4 w-4" />
              </Button>
            )}
            {chore.status === CHORE_STATUS.IN_PROGRESS && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleStatusChange(CHORE_STATUS.COMPLETED)}
                className="h-8 w-8 text-hive-success"
                title="Complete"
              >
                <CheckCircle className="h-4 w-4" />
              </Button>
            )}
            {isCreator && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="h-8 w-8 text-hive-slate hover:text-hive-danger"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
