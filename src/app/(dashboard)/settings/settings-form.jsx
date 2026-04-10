"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { updateProfile } from "./actions";

function PreferenceSlider({
  label,
  value,
  onChange,
  labels = ["No", "Occasionally", "Regularly"],
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <span className="text-xs text-hive-slate">
          {labels[value] || labels[0]}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={2}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-500"
      />
    </div>
  );
}

export function SettingsForm({ profile, group, stats }) {
  const router = useRouter();
  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const prefs = profile?.preferences || {};
  const [currency, setCurrency] = useState(prefs.currency || "CAD");
  const [defaultSplit, setDefaultSplit] = useState(prefs.defaultSplit || "equal");
  const [emailNotifs, setEmailNotifs] = useState(prefs.emailNotifs ?? true);

  const [drinking, setDrinking] = useState(prefs.drinking ?? 0);
  const [smoking, setSmoking] = useState(prefs.smoking ?? 0);
  const [guests, setGuests] = useState(prefs.guests ?? 1);
  const [noise, setNoise] = useState(prefs.noise ?? 1);
  const [cleanliness, setCleanliness] = useState(prefs.cleanliness ?? 1);
  const [sleepSchedule, setSleepSchedule] = useState(prefs.sleepSchedule ?? 1);
  const [studyAtHome, setStudyAtHome] = useState(prefs.studyAtHome ?? 1);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setIsLoading(true);

    const formData = new FormData(e.target);

    formData.set("currency", currency);
    formData.set("defaultSplit", defaultSplit);
    formData.set("emailNotifs", String(emailNotifs));
    formData.set("drinking", String(drinking));
    formData.set("smoking", String(smoking));
    formData.set("guests", String(guests));
    formData.set("noise", String(noise));
    formData.set("cleanliness", String(cleanliness));
    formData.set("sleepSchedule", String(sleepSchedule));
    formData.set("studyAtHome", String(studyAtHome));

    const result = await updateProfile(formData);

    setIsLoading(false);
    if (result?.error) setError(result.error);
    else setSuccess(true);
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 pt-6 pb-5">
      <form id="settings-form" onSubmit={handleSubmit} className="space-y-8">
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

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={profile?.email || ""}
                  disabled
                  className="bg-muted"
                />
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
            </div>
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

          <CardContent className="space-y-6">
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

            <div className="pt-2">
              <p className="mb-3 text-sm font-semibold text-hive-navy">
                Roommate preferences
              </p>

              <div className="grid gap-5 md:grid-cols-2">
                <PreferenceSlider
                  label="Drinking"
                  value={drinking}
                  onChange={setDrinking}
                  labels={["No", "Occasionally", "Regularly"]}
                />

                <PreferenceSlider
                  label="Smoking"
                  value={smoking}
                  onChange={setSmoking}
                  labels={["No", "Occasionally", "Regularly"]}
                />

                <PreferenceSlider
                  label="Guests over"
                  value={guests}
                  onChange={setGuests}
                  labels={["Rarely", "Sometimes", "Often"]}
                />

                <PreferenceSlider
                  label="Noise level"
                  value={noise}
                  onChange={setNoise}
                  labels={["Quiet", "Normal", "Loud"]}
                />

                <PreferenceSlider
                  label="Cleanliness"
                  value={cleanliness}
                  onChange={setCleanliness}
                  labels={["Low", "Medium", "High"]}
                />

                <PreferenceSlider
                  label="Sleep schedule"
                  value={sleepSchedule}
                  onChange={setSleepSchedule}
                  labels={["Early", "Normal", "Late"]}
                />

                <PreferenceSlider
                  label="Study at home"
                  value={studyAtHome}
                  onChange={setStudyAtHome}
                  labels={["Rarely", "Sometimes", "Often"]}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        {/* SAVE BAR */}
        <div className="sticky bottom-4 z-30 flex justify-end pr-1">
            <Button
             type="submit"
              form="settings-form"
              disabled={isLoading}
              className="bg-hive-honey text-white hover:bg-hive-amber shadow-lg"
            >
          {isLoading ? "Saving..." : "Save changes"}
            </Button>
        </div>
      </form>

      {/* DANGER ZONE */}
      <Card className="border-hive-danger/30">
        <CardHeader>
          <CardTitle className="font-serif text-hive-danger">Danger zone</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-hive-navy">Sign out</p>
            <p className="text-sm text-hive-slate">
              You’ll be returned to the login screen.
            </p>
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