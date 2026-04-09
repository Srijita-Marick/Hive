"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createTag } from "@/app/(dashboard)/calendar/actions";

export function TagForm({ onTagAdded }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = new FormData(e.target);
    const result = await createTag(formData);

    setIsLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setOpen(false);

    if (onTagAdded) onTagAdded();
  }

 return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber mt-4">
          <Plus className="mr-2 h-4 w-4" />
          Add Tag
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">Add Tag</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Work, Birthday, etc." required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="colour">Colour</Label>
            <Input id="colour" name="colour" type="color" step="0.01" min="0.01" placeholder="0.00" required />
          </div>
          <Button type="submit" disabled={isLoading} className="w-full bg-hive-honey text-white hover:bg-hive-amber">
            {isLoading ? "Adding..." : "Add Tag"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
