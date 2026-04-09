"use client";

import { useState } from "react";
import { Copy, Check, SendHorizonal } from "lucide-react";
import { createSubletter } from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function InvitePanel({ latestSubletter }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!latestSubletter?.invite_code) return;
    await navigator.clipboard.writeText(latestSubletter.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="space-y-5 p-6">
        <div>
          <h2 className="text-2xl font-semibold text-hive-navy">
            Invite someone
          </h2>
        </div>

        <div className="space-y-4 rounded-xl bg-slate-50 p-4">
          <div>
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
          </div>

          <form action={createSubletter} className="space-y-3">
            <div>
              <p className="mb-2 text-sm font-medium text-hive-navy">
                Or invite via email
              </p>
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <input
                  name="fullName"
                  type="text"
                  placeholder="Full name"
                  className="rounded-md border border-slate-300 p-2"
                />
                <input
                  name="email"
                  type="email"
                  placeholder="roommate@example.com"
                  className="rounded-md border border-slate-300 p-2"
                />
                <Button className="bg-hive-honey text-white hover:bg-hive-amber">
                  <SendHorizonal className="mr-2 h-4 w-4" />
                  Send invite
                </Button>
              </div>
            </div>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}