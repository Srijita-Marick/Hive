"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const ERROR_MESSAGES = {
  missing_code: "Invalid magic link. Please try again.",
  auth_failed: "Authentication failed. Please try again.",
};

function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState("");

  const urlError = searchParams.get("error");
  const inviteCode = searchParams.get("invite");

  // Persist invite code so it survives the magic link redirect
  useEffect(() => {
    if (inviteCode) {
      document.cookie = `hive_invite=${inviteCode}; path=/; max-age=3600; SameSite=Lax`;
      localStorage.setItem("hive_invite_code", inviteCode);
    }
  }, [inviteCode]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const redirectUrl = new URL("/auth/callback", window.location.origin);
    if (inviteCode) redirectUrl.searchParams.set("invite", inviteCode);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl.toString(),
      },
    });

    setIsLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setIsSent(true);
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-serif text-hive-navy">Sign in</CardTitle>
        <CardDescription>Enter your email to receive a magic link</CardDescription>
      </CardHeader>
      <CardContent>
        {inviteCode && (
          <div className="mb-4 rounded-md bg-hive-honey/10 border border-hive-honey/20 px-4 py-3 text-sm text-hive-amber">
            Sign in or create an account to join your group.
          </div>
        )}

        {(error || urlError) && (
          <div className="mb-4 rounded-md bg-hive-danger/10 border border-hive-danger/20 px-4 py-3 text-sm text-hive-danger">
            {error || ERROR_MESSAGES[urlError] || "Something went wrong."}
          </div>
        )}

        {isSent ? (
          <div className="space-y-3">
            <div className="rounded-md bg-hive-success/10 border border-hive-success/20 px-4 py-3 text-center text-sm text-hive-success">
              Check your email for the magic link.
              <div className="mt-1 text-xs text-hive-success/80">Sent to {email}</div>
            </div>
            <button
              type="button"
              onClick={() => setIsSent(false)}
              className="w-full text-sm text-hive-slate hover:text-hive-navy transition-colors"
            >
              Wrong email? Go back
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-hive-honey text-white hover:bg-hive-amber"
            >
              {isLoading ? "Sending..." : "Send magic link"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-hive-slate">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
