"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EmptyState from "./empty-state";
import ChecklistTaskCard from "./checklist-task-card";

export default function ChecklistTabs({
  pending,
  completed,
  isPrimaryTenant = false,
}) {
  return (
    <Tabs defaultValue="assigned">
      <TabsList>
        <TabsTrigger value="assigned">
          Assigned ({pending.length})
        </TabsTrigger>
        <TabsTrigger value="completed">
          Completed ({completed.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="assigned" className="space-y-4 pt-4">
        {pending.length ? (
          pending.map((task) => (
            <ChecklistTaskCard
              key={task.id}
              task={task}
              isPrimaryTenant={isPrimaryTenant}
            />
          ))
        ) : (
          <EmptyState
            message={
              isPrimaryTenant
                ? "No tasks assigned yet."
                : "No move out list assigned."
            }
          />
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-4 pt-4">
        {completed.length ? (
          completed.map((task) => (
            <ChecklistTaskCard
              key={task.id}
              task={task}
              isPrimaryTenant={isPrimaryTenant}
            />
          ))
        ) : (
          <EmptyState message="No completed tasks yet." />
        )}
      </TabsContent>
    </Tabs>
  );
}