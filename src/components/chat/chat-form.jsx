"use client";


import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createChat } from "@/app/(dashboard)/chat/action";


export function ChatForm({ members, currentUserId }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);


  function toggleMember(userId) {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }


  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);


    const formData = new FormData(e.target);
    formData.append("members", JSON.stringify(selectedMembers));
    const result = await createChat(formData);


    setIsLoading(false);


    if (result.error) {
      setError(result.error);
      return;
    }


    setOpen(false);
    setSelectedMembers([]);
  }


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-hive-honey text-white hover:bg-hive-amber">
          <Plus className="mr-2 h-4 w-4" />
          Create Chat
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-hive-navy">Create Chat</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Chat Name</Label>
            <Input id="name" name="name" placeholder="e.g. Upstairs Roomies" required />
          </div>
          <div className="space-y-2">
            <Label>Add Members</Label>
            <div className="space-y-1">
              {members?.filter((m) => m.user_id !== currentUserId).map((m) => {
                const name = m.profiles?.full_name || m.profiles?.email || "Unknown";
                const isSelected = selectedMembers.includes(m.user_id);
                return (
                  <div
                    key={m.user_id}
                    onClick={() => toggleMember(m.user_id)}
                    className={`px-4 py-2 rounded-lg cursor-pointer text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-hive-honey text-white"
                        : "bg-hive-cream text-hive-navy hover:bg-hive-honey/20"
                    }`}
                  >
                    {name}
                  </div>
                );
              })}
            </div>
          </div>
          <Button type="submit" disabled={isLoading} className="w-full bg-hive-honey text-white hover:bg-hive-amber">
            {isLoading ? "Creating..." : "Create Chat"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
