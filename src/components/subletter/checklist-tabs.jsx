"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ChecklistTaskCard from "./checklist-task-card";

export default function ChecklistTabs({ pending, completed }) {
  return (
    <Tabs defaultValue="pending">
      <TabsList>
        <TabsTrigger value="pending">
          Assigned ({pending.length})
        </TabsTrigger>
        <TabsTrigger value="completed">
          Completed ({completed.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="pending" className="space-y-3">
        {pending.length ? (
          pending.map((task) => (
            <ChecklistTaskCard key={task.id} task={task} />
          ))
        ) : (
          <p className="text-sm text-hive-slate">No assigned tasks.</p>
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-3">
        {completed.length ? (
          completed.map((task) => (
            <ChecklistTaskCard key={task.id} task={task} />
          ))
        ) : (
          <p className="text-sm text-hive-slate">No completed tasks.</p>
        )}
      </TabsContent>
    </Tabs>
  );
}