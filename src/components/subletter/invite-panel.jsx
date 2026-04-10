"use client";

import { useState } from "react";
import { Copy, Check, KeyRound, Sparkles } from "lucide-react";
import {
  generateSubletterInviteCode,
  joinSubletterByCode,
} from "@/app/(dashboard)/subletter/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function InvitePanel({
  latestSubletter,
  canInvite = true,
  inviteCodeFromUrl = "",
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!latestSubletter?.invite_code) return;
    await navigator.clipboard.writeText(latestSubletter.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-hive-navy md:text-4xl">
          Hand off your space with less stress
        </h1>
        <p className="max-w-2xl text-sm text-hive-slate md:text-base">
          Invite your subletter, share the code, and keep move-out tasks organized
          in one place.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <CardContent className="space-y-5 p-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-hive-honey" />
                <h2 className="text-xl font-semibold text-hive-navy">
                  Invite someone
                </h2>
              </div>
              <p className="text-sm text-hive-slate">
                Generate a code and share it with your subletter.
              </p>
            </div>

            {canInvite ? (
              <>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-hive-navy">
                    Invite code
                  </p>

                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                    <span className="font-mono text-sm font-semibold tracking-wide text-hive-navy md:text-base">
                      {latestSubletter?.invite_code || "No code generated yet"}
                    </span>

                    <button
                      type="button"
                      onClick={handleCopy}
                      disabled={!latestSubletter?.invite_code}
                      className="text-slate-500 transition hover:text-hive-navy disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Copy invite code"
                    >
                      {copied ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <form action={generateSubletterInviteCode}>
                  <Button className="rounded-full bg-hive-honey px-6 text-white hover:bg-hive-amber">
                    Generate Code
                  </Button>
                </form>
              </>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-hive-slate">
                Join a group first to generate subletter invite codes.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <CardContent className="space-y-5 p-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-hive-navy" />
                <h2 className="text-xl font-semibold text-hive-navy">
                  Have an invite code?
                </h2>
              </div>
              <p className="text-sm text-hive-slate">
                Enter the code from the primary tenant to join as a subletter.
              </p>
            </div>

            <form action={joinSubletterByCode} className="space-y-3">
              <input
                name="inviteCode"
                type="text"
                defaultValue={inviteCodeFromUrl}
                placeholder="Enter invite code"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-hive-honey"
              />

              <Button className="rounded-full bg-hive-navy px-6 text-white hover:bg-slate-800">
                Join with Code
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}