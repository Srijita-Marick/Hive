"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { createSubletter } from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function InvitePanel({ latestSubletter, groupName, inviterName }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!latestSubletter?.invite_code) return;
    await navigator.clipboard.writeText(latestSubletter.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Card>
      <CardContent className="space-y-5 p-6">
        <div>
          <h2 className="text-xl font-semibold text-hive-navy">
            Invite someone
          </h2>
          <p className="text-sm text-hive-slate">
            Create an invite code. If you add an email, Hive will send the invite automatically.
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-2 text-sm font-medium text-hive-navy">Invite code</p>
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
            <span className="text-sm font-medium text-slate-600">
              {latestSubletter?.invite_code || "Create a subletter to generate a code"}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!latestSubletter?.invite_code}
              className="text-slate-500 transition hover:text-hive-navy disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Copy invite code"
            >
              {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            </button>
          </div>

          {latestSubletter && (
            <p className="mt-2 text-xs text-hive-slate">
              Latest invite for {latestSubletter.full_name}
              {latestSubletter.email ? ` • ${latestSubletter.email}` : ""}
            </p>
          )}
        </div>

        <form action={createSubletter} className="grid gap-4 md:grid-cols-3">
          <input
            name="fullName"
            type="text"
            placeholder="Full name"
            className="rounded-md border border-slate-300 p-2"
          />
          <input
            name="email"
            type="email"
            placeholder="Email (optional)"
            className="rounded-md border border-slate-300 p-2"
          />
          <Button className="bg-hive-honey text-white hover:bg-hive-amber">
            Create Invite
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}