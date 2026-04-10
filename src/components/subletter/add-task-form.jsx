"use client";

import { createMoveOutChecklist, createMoveOutTask } from "@/app/(dashboard)/subletter/actions";
import { Button } from "@/components/ui/button";

export default function AddTaskForm({ checklistId, subletterRecordId }) {
  if (!checklistId) {
    return (
      <form action={createMoveOutChecklist}>
        <input type="hidden" name="subletterRecordId" value={subletterRecordId} />
        <Button className="bg-hive-honey text-white hover:bg-hive-amber">
          + Create Checklist
        </Button>
      </form>
    );
  }

  return (
    <form action={createMoveOutTask} className="flex flex-wrap gap-2">
      <input type="hidden" name="checklistId" value={checklistId} />

      <input
        name="title"
        placeholder="Task name"
        className="rounded-md border border-slate-300 p-2"
      />

      <input
        name="dueDate"
        type="date"
        className="rounded-md border border-slate-300 p-2"
      />

      <Button className="bg-hive-honey text-white hover:bg-hive-amber">
        + Add Task
      </Button>
    </form>
  );
}