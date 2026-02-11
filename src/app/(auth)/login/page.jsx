"use client";

import { Suspense, useState } from "react";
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

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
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
        {(error || urlError) && (
          <div className="mb-4 rounded-md bg-hive-danger/10 border border-hive-danger/20 px-4 py-3 text-sm text-hive-danger">
            {error || ERROR_MESSAGES[urlError] || "Something went wrong."}
          </div>
        )}

        {isSent ? (
          <div className="rounded-md bg-hive-success/10 border border-hive-success/20 px-4 py-3 text-center text-sm text-hive-success">
            Check your email for the magic link.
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
