"use client";

import {
  updateMoveOutTaskStatus,
  deleteMoveOutTask,
} from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ChecklistTaskCard({ task }) {
  const assignedName =
    task.profiles?.full_name || task.profiles?.email || "Unassigned";

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div>
          <h3 className="font-semibold text-hive-navy">{task.title}</h3>
          <p className="text-sm text-hive-slate">Assigned to: {assignedName}</p>
          <p className="text-sm text-hive-slate">
            Due: {task.due_date || "No due date"}
          </p>
        </div>

        <div className="flex gap-2">
          {task.status !== "completed" && (
            <form
              action={updateMoveOutTaskStatus.bind(null, task.id, "completed")}
            >
              <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                Mark Complete
              </Button>
            </form>
          )}

          <form action={deleteMoveOutTask.bind(null, task.id)}>
            <Button type="submit" variant="outline">
              Remove
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}