"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { updateProfile } from "./actions";

export function SettingsForm({ profile, group, stats }) {
  const { signOut } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Preferences (stored in profile.preferences if you have it)
  const prefs = profile?.preferences || {};
  const [currency, setCurrency] = useState(prefs.currency || "CAD");
  const [defaultSplit, setDefaultSplit] = useState(prefs.defaultSplit || "equal");
  const [emailNotifs, setEmailNotifs] = useState(prefs.emailNotifs ?? true);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setIsLoading(true);

    const formData = new FormData(e.target);

    // add preferences into the form payload
    formData.set("currency", currency);
    formData.set("defaultSplit", defaultSplit);
    formData.set("emailNotifs", String(emailNotifs));

    const result = await updateProfile(formData);

    setIsLoading(false);
    if (result?.error) setError(result.error);
    else setSuccess(true);
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      {/* PROFILE */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Profile</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-hive-wax text-hive-navy text-xl font-semibold">
                {(profile?.full_name || profile?.email || "?").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-lg font-semibold text-hive-navy">
                {profile?.full_name || "No name set"}
              </p>
              <p className="text-sm text-hive-slate">{profile?.email}</p>
              <p className="text-xs text-hive-slate">
                Manage your personal info and how it appears in your group.
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-hive-danger/10 px-3 py-2 text-sm text-hive-danger">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-md bg-hive-success/10 px-3 py-2 text-sm text-hive-success">
              Saved.
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={profile?.email || ""} disabled className="bg-muted" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                name="fullName"
                defaultValue={profile?.full_name || ""}
                required
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-hive-honey text-white hover:bg-hive-amber"
              >
                {isLoading ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* GROUP */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Group</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-hive-slate">Group name</p>
            <p className="font-medium text-hive-navy">{group?.name || "No group"}</p>
          </div>
          <div>
            <p className="text-sm text-hive-slate">Members</p>
            <p className="font-medium text-hive-navy">{group?.memberCount ?? 0}</p>
          </div>
          <div className="md:col-span-2 text-sm text-hive-slate">
            Group management is available from the Group page.
          </div>
        </CardContent>
      </Card>

      {/* STATS */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Your stats</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">Total spent</p>
            <p className="text-xl font-semibold text-hive-navy">
              ${Number(stats?.totalSpent || 0).toFixed(2)}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">Expenses added</p>
            <p className="text-xl font-semibold text-hive-navy">
              {stats?.expensesCount ?? 0}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">You owe</p>
            <p className="text-xl font-semibold text-hive-danger">
              ${Number(stats?.youOwe || 0).toFixed(2)}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm text-hive-slate">You are owed</p>
            <p className="text-xl font-semibold text-hive-success">
              ${Number(stats?.youAreOwed || 0).toFixed(2)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* PREFERENCES */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-hive-navy">Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Currency</Label>
            <select
              className="w-full rounded-md border bg-white px-3 py-2 text-sm"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="CAD">CAD</option>
              <option value="USD">USD</option>
              <option value="BDT">BDT</option>
              <option value="EUR">EUR</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label>Default split</Label>
            <select
              className="w-full rounded-md border bg-white px-3 py-2 text-sm"
              value={defaultSplit}
              onChange={(e) => setDefaultSplit(e.target.value)}
            >
              <option value="equal">Equal split</option>
              <option value="custom">Custom split</option>
              <option value="percent">Percent split</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <p className="text-sm font-medium text-hive-navy">Email notifications</p>
              <p className="text-xs text-hive-slate">Expense and group updates</p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifs}
              onChange={(e) => setEmailNotifs(e.target.checked)}
              className="h-4 w-4"
            />
          </div>
        </CardContent>
      </Card>

      {/* DANGER ZONE */}
      <Card className="border-hive-danger/30">
        <CardHeader>
          <CardTitle className="font-serif text-hive-danger">Danger zone</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-hive-navy">Sign out</p>
            <p className="text-sm text-hive-slate">You’ll be returned to the login screen.</p>
          </div>

          <Button
            variant="outline"
            onClick={signOut}
            className="border-hive-danger text-hive-danger hover:bg-hive-danger hover:text-white"
          >
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}