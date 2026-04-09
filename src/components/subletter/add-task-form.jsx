"use client";

import { createMoveOutTask } from "@/app/(dashboard)/subletter/actions";
import { Button } from "@/components/ui/button";

export default function AddTaskForm({ checklistId }) {
  return (
    <form action={createMoveOutTask} className="grid gap-3 md:grid-cols-3">
      <input type="hidden" name="checklistId" value={checklistId} />
      <input
        name="title"
        type="text"
        placeholder="Task title"
        className="rounded-md border border-slate-300 p-2"
      />
      <input
        name="dueDate"
        type="date"
        className="rounded-md border border-slate-300 p-2"
      />
      <Button className="bg-hive-honey text-white hover:bg-hive-amber">
        Add Task
      </Button>
    </form>
  );
}