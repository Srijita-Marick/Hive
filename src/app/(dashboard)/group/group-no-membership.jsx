"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createGroup, joinGroup } from "./actions";

export function GroupNoMembership() {
  const [createError, setCreateError] = useState("");
  const [joinError, setJoinError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  async function handleCreate(e) {
    e.preventDefault();
    setCreateError("");
    setIsCreating(true);
    const formData = new FormData(e.target);
    const result = await createGroup(formData);
    setIsCreating(false);
    if (result.error) setCreateError(result.error);
  }

  async function handleJoin(e) {
    e.preventDefault();
    setJoinError("");
    setIsJoining(true);
    const formData = new FormData(e.target);
    const result = await joinGroup(formData);
    setIsJoining(false);
    if (result.error) setJoinError(result.error);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Create a group</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            {createError && (
              <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
                {createError}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Group name</Label>
              <Input id="name" name="name" placeholder="e.g. Apartment 4B" required />
            </div>
            <Button type="submit" disabled={isCreating} className="bg-hive-honey text-white hover:bg-hive-amber">
              {isCreating ? "Creating..." : "Create group"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Separator className="flex-1" />
        <span className="text-sm text-hive-slate">or</span>
        <Separator className="flex-1" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Join a group</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleJoin} className="space-y-4">
            {joinError && (
              <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
                {joinError}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="inviteCode">Invite code</Label>
              <Input id="inviteCode" name="inviteCode" placeholder="Enter invite code" required />
            </div>
            <Button type="submit" disabled={isJoining} variant="outline">
              {isJoining ? "Joining..." : "Join group"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
