"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createExpense } from "@/app/(dashboard)/expenses/actions";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

export function ExpenseForm({ users = [], userId }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shareOption, setShareOption] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState([]);

  function toggleUser(id) {
    setSelectedUsers((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const formData = new FormData(e.target);
    const sharedWithArray =
      shareOption === "all" ? ["all"] : [...selectedUsers, userId];

    formData.delete("sharedWith");
    sharedWithArray.forEach((id) => formData.append("sharedWith", id));
    const result = await createExpense(formData);

    setIsLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (newOpen) {
          setSelectedUsers([]);
          setShareOption("all");
          setError("");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber">
          <Plus className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">Add Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="Groceries, utilities, etc." required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input id="amount" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select name="category" required>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Split With</Label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shareOption === "all"}
                onChange={() => setShareOption(shareOption === "all" ? "specific" : "all")}
                className="form-radio h-4 w-4 rounded-full text-blue-600"
              />
              Share with all users
            </label>
            {shareOption === "specific" && (
              <div className="mt-2 flex flex-wrap gap-2">
                {users
                  .filter((user) => user.id !== userId)
                  .map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => toggleUser(user.id)}
                      className={`rounded-full border px-3 py-1 ${
                        selectedUsers.includes(user.id)
                          ? "border-hive-success bg-hive-success text-white"
                          : "border-hive-honey bg-hive-honey text-white"
                      }`}
                    >
                      {user.full_name || user.email}
                    </button>
                  ))}
              </div>
            )}
          </div>
          <input type="hidden" name="splitType" value="equal" />
          <Button type="submit" disabled={isLoading} className="w-full bg-hive-honey text-white hover:bg-hive-amber">
            {isLoading ? "Adding..." : "Add Expense"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
