"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EmptyState from "./empty-state";

export default function ChecklistTabs({ pending, completed, isPrimaryTenant = false }) {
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
          <div className="space-y-3">{/* tasks will go here later */}</div>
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
          <div className="space-y-3">{/* completed tasks later */}</div>
        ) : (
          <EmptyState message="No completed tasks yet." />
        )}
      </TabsContent>
    </Tabs>
  );
}