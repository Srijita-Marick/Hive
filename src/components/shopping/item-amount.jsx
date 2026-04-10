"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {Dialog,DialogContent,DialogHeader,DialogTitle} from "@/components/ui/dialog";
import { createExpense } from "@/app/(dashboard)/expenses/actions";
import { updateItem } from "@/app/(dashboard)/shopping/actions";
export function Amount({ users = [], userId, item, open, onClose }) {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [shareOption, setShareOption] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState([]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    await updateItem(item.id, { is_bought: true, bought_by:  userId});
    const formData = new FormData(e.target);

    const sharedWithArray =
      shareOption === "all"
        ? ["all"]
        : [...selectedUsers, userId];

    formData.delete("sharedWith");

    sharedWithArray.forEach((id) => {
      formData.append("sharedWith", id);
    });

    const result = await createExpense(formData);

    setIsLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    onClose?.();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        if (!newOpen) onClose?.();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">
            Add Item Amount
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="1"
              defaultValue="1"
              required
            />
          </div>

          <input type="hidden" name="description" value={item.name} />
          <input
            type="hidden"
            name="category"
            value={item.category || "Other"}
          />
          <input type="hidden" name="splitType" value="equal" />

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Saving..." : "Add Expense"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}