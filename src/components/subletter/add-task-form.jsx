"use client";

import { createMoveOutTask } from "@/app/(dashboard)/subletter/actions";
import { Button } from "@/components/ui/button";

export default function AddTaskForm({ checklistId }) {
  return (
    <form action={createMoveOutTask} className="flex gap-2">
      <input type="hidden" name="checklistId" value={checklistId} />

      <input
        name="title"
        placeholder="Task name"
        className="rounded-md border p-2"
      />

      <input
        name="dueDate"
        type="date"
        className="rounded-md border p-2"
      />

      <Button className="bg-hive-honey text-white">
        Add Task
      </Button>
    </form>
  );
}