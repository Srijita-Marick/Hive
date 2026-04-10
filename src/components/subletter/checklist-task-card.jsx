"use client";

import {
  updateMoveOutTaskStatus,
  deleteMoveOutTask,
} from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ChecklistTaskCard({ task, isPrimaryTenant }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="flex items-center justify-between gap-4 p-4">
        <div>
          <p className="font-medium text-hive-navy">{task.title}</p>
          {task.due_date && (
            <p className="text-sm text-hive-slate">
              Due{" "}
              {new Date(task.due_date).toLocaleDateString("en-CA", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          )}
          <p className="mt-1 text-xs text-hive-slate">
            Status: {task.status}
          </p>
        </div>

        <div className="flex gap-2">
          {!isPrimaryTenant && task.status !== "completed" && (
            <form action={updateMoveOutTaskStatus.bind(null, task.id, "completed")}>
              <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                Mark Complete
              </Button>
            </form>
          )}

          {isPrimaryTenant && (
            <form action={deleteMoveOutTask.bind(null, task.id)}>
              <Button variant="outline" className="border-red-300 text-red-500 hover:bg-red-50">
                Delete
              </Button>
            </form>
          )}
        </div>
      </CardContent>
    </Card>
  );
}