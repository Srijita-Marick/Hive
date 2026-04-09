"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { addSection } from "@/app/(dashboard)/agreement/actions";

export function AddSectionForm({ groupId }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = new FormData(e.target);
    const result = await addSection(groupId, formData.get("label"));

    setIsLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setOpen(false);
    e.target.reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="border-hive-honey text-hive-honey hover:bg-hive-wax">
          <Plus className="mr-2 h-4 w-4" />
          Add Section
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">Add Section</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          <Input
            name="label"
            placeholder="e.g. Kitchen Rules, Pet Policy..."
            required
          />
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-hive-honey text-white hover:bg-hive-amber"
          >
            {isLoading ? "Adding..." : "Add Section"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}