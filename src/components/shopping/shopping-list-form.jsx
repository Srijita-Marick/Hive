"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createItem } from "@/app/(dashboard)/shopping/actions";
import { SHOPPING_CATEGORIES } from "@/lib/constants";

export function ShoppingListForm({ users = [], userId }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shareOption, setShareOption] = useState("all"); // "all" or "specific"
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
    let sharedWithArray = shareOption === "all" ? ["all"] : [...selectedUsers, userId];
    formData.delete("sharedWith"); 
    sharedWithArray.forEach(id => formData.append("sharedWith", id));

    const result = await createItem(formData);

    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }

    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (newOpen) {
          // Reset form state when opening
          setSelectedUsers([]);
          setShareOption("all");
          setError("");
        }
      }}>
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber">
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">Add Item</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Groceries, utilities, etc." required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="Details" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" name="quantity" type="number" step="1" min="1" defaultValue="1" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select name="category" required>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {SHOPPING_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Shared With</Label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shareOption === "all"}
                onChange={() => setShareOption(shareOption === "all" ? "specific" : "all")}
                className="form-radio h-4 w-4 text-blue-600 rounded-full"
              />
              Share with All Users
            </label>

            {shareOption === "specific" && (
              <div className="mt-2 flex flex-wrap gap-2">
                {users
                  .filter(u => u.user_id !== userId)
                  .map(u => (
                    <button
                      key={u.user_id}
                      type="button"
                      onClick={() => toggleUser(u.user_id)}
                      className={`px-3 py-1 rounded-full border ${
                        selectedUsers.includes(u.user_id)
                          ? "bg-hive-success text-white border-hive-success"
                          : "bg-hive-honey text-white border-hive-honey"
                      }`}
                    >
                      {u.full_name}
                    </button>
                  ))}
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-hive-honey text-white hover:bg-hive-amber"
          >
            {isLoading ? "Adding..." : "Add Item"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}