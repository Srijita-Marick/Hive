"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Plus, UserPlus } from "lucide-react";
import { createGroup, joinGroup } from "./actions";
import { useToast } from "@/hooks/use-toast";

export function GroupNoMembership({ error: urlError }) {
  const [createError, setCreateError] = useState("");
  const [joinError, setJoinError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const toast = useToast();

  async function handleCreate(e) {
    e.preventDefault();
    setCreateError("");
    setIsCreating(true);
    const formData = new FormData(e.target);
    const result = await createGroup(formData);
    setIsCreating(false);
    if (result.error) { setCreateError(result.error); return; }
    toast.success("Group created", "You are now the admin");
  }

  async function handleJoin(e) {
    e.preventDefault();
    setJoinError("");
    setIsJoining(true);
    const formData = new FormData(e.target);
    const result = await joinGroup(formData);
    setIsJoining(false);
    if (result.error) { setJoinError(result.error); return; }
    toast.success("Joined group", "Welcome to the group");
  }

  return (
    <div className="space-y-8 pb-5">
      {urlError && (
        <div className="rounded-lg bg-hive-danger/10 px-4 py-3 text-sm text-hive-danger">
          {urlError}
        </div>
      )}

      {/* Create section */}
      <section className="rounded-xl bg-card p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hive-wax">
            <Plus className="h-5 w-5 text-hive-amber" />
          </div>
          <h2 className="text-lg font-serif font-semibold text-hive-navy">Create a group</h2>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          {createError && (
            <div className="rounded-lg bg-hive-danger/10 px-4 py-3 text-sm text-hive-danger">
              {createError}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Group name</Label>
            <Input id="name" name="name" placeholder="e.g. Apartment 4B" required className="h-12" />
          </div>
          <Button type="submit" disabled={isCreating} className="w-full h-12 bg-hive-honey text-white hover:bg-hive-amber">
            {isCreating ? "Creating..." : "Create group"}
          </Button>
        </form>
      </section>

      <div className="flex items-center gap-4">
        <Separator className="flex-1" />
        <span className="text-sm text-hive-slate">or</span>
        <Separator className="flex-1" />
      </div>

      {/* Join section */}
      <section className="rounded-xl bg-card p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
            <UserPlus className="h-5 w-5 text-blue-500" />
          </div>
          <h2 className="text-lg font-serif font-semibold text-hive-navy">Join a group</h2>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          {joinError && (
            <div className="rounded-lg bg-hive-danger/10 px-4 py-3 text-sm text-hive-danger">
              {joinError}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="inviteCode">Invite code</Label>
            <Input id="inviteCode" name="inviteCode" placeholder="Enter invite code" required className="h-12" />
          </div>
          <Button type="submit" disabled={isJoining} variant="outline" className="w-full h-12">
            {isJoining ? "Joining..." : "Join group"}
          </Button>
        </form>
      </section>
    </div>
  );
}
