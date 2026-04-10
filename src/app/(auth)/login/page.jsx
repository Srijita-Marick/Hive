"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Mail, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";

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
      options: { emailRedirectTo: redirectUrl.toString() },
    });

    setIsLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setIsSent(true);
  }

  return (
    <div className="rounded-3xl bg-white p-8 shadow-xl ring-1 ring-[#d8c3ad]/30">
      <div className="mb-6 text-center">
        <h2 className="font-serif text-2xl font-bold text-[#1d1c13]">Sign in</h2>
        <p className="mt-1 text-sm text-[#534434]">
          Enter your email to receive a magic link
        </p>
      </div>

      {inviteCode && (
        <div className="mb-4 rounded-xl bg-[#fdf9e9] px-4 py-3 text-sm text-[#855300] ring-1 ring-[#f59e0b]/30">
          Sign in or create an account to join your group.
        </div>
      )}

      {(error || urlError) && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">
          {error || ERROR_MESSAGES[urlError] || "Something went wrong."}
        </div>
      )}

      {isSent ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#fdf9e9] px-4 py-6 text-center ring-1 ring-[#f59e0b]/20">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f59e0b]/15">
              <CheckCircle2 className="h-6 w-6 text-[#855300]" />
            </div>
            <div>
              <p className="font-serif text-lg font-semibold text-[#1d1c13]">
                Check your email
              </p>
              <p className="mt-1 text-sm text-[#534434]">
                We sent a magic link to
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#855300]">
                {email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsSent(false)}
            className="w-full text-sm font-medium text-[#534434] transition-colors hover:text-[#855300]"
          >
            Wrong email? Go back
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-xs font-semibold uppercase tracking-wider text-[#867461]"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#867461]" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                suppressHydrationWarning
                className="w-full rounded-full border border-[#d8c3ad] bg-[#fdf9e9] py-3 pl-10 pr-4 text-sm text-[#1d1c13] placeholder:text-[#867461] transition-all focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/20"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            suppressHydrationWarning
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f59e0b] px-6 py-3.5 text-base font-bold text-[#613b00] shadow-md shadow-[#f59e0b]/30 transition-all hover:bg-[#ffb95f] hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              "Sending..."
            ) : (
              <>
                Send magic link
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-[#534434]">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
