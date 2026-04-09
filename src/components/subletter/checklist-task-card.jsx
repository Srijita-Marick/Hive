"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ChecklistTaskCard from "./checklist-task-card";
import EmptyState from "./empty-state";

export default function ChecklistTabs({ pending, completed }) {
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
            <ChecklistTaskCard key={task.id} task={task} />
          ))
        ) : (
          <EmptyState message="No tasks assigned yet." />
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-4 pt-4">
        {completed.length ? (
          completed.map((task) => (
            <ChecklistTaskCard key={task.id} task={task} />
          ))
        ) : (
          <EmptyState message="No completed tasks yet." />
        )}
      </TabsContent>
    </Tabs>
  );
}