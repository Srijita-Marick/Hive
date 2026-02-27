"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { updateProfile } from "./actions";

export function SettingsForm({ profile }) {
  const { signOut } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setIsLoading(true);

    const formData = new FormData(e.target);
    const result = await updateProfile(formData);

    setIsLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(true);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-hive-wax text-hive-navy text-xl font-semibold">
                {(profile?.full_name || profile?.email || "?").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-hive-navy">{profile?.full_name || "No name set"}</p>
              <p className="text-sm text-hive-slate">{profile?.email}</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">{error}</div>
            )}
            {success && (
              <div className="rounded-md bg-hive-success/10 px-3 py-2 text-sm text-hive-success">Profile updated.</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={profile?.email || ""} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" name="fullName" defaultValue={profile?.full_name || ""} required />
            </div>
            <Button type="submit" disabled={isLoading} className="bg-hive-honey text-white hover:bg-hive-amber">
              {isLoading ? "Saving..." : "Save"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Button variant="outline" onClick={signOut} className="border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white">
        Sign out
      </Button>
    </div>
  );
}
