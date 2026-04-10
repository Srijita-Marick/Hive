"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

function getInviteCode(searchParams) {
  const fromUrl = searchParams.get("invite");
  if (fromUrl) return fromUrl;

  const match = document.cookie.match(/(?:^|;\s*)hive_invite=([^;]+)/);
  if (match) return match[1];

  return localStorage.getItem("hive_invite_code");
}

function clearInviteCode() {
  document.cookie = "hive_invite=; path=/; max-age=0";
  localStorage.removeItem("hive_invite_code");
}

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    async function handleAuthCallback() {
      const error = searchParams.get("error");
      const inviteCode = getInviteCode(searchParams);

      if (error) {
        router.replace(`/login?error=${encodeURIComponent(error)}`);
        return;
      }

      // Try to get the current session first
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        // If session is not already available, try exchanging code if present
        const code = searchParams.get("code");

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) {
            router.replace("/login?error=auth_failed");
            return;
          }
        }
      }

      // Re-check session after possible exchange
      const {
        data: { session: finalSession },
      } = await supabase.auth.getSession();

      if (!finalSession) {
        router.replace("/login?error=missing_session");
        return;
      }

      if (inviteCode) {
        clearInviteCode();

        const { error: joinError } = await supabase.rpc("join_group_by_invite", {
          invite: inviteCode,
        });

        if (joinError) {
          console.warn("Failed to join group", joinError);
        }

        router.replace("/group");
        return;
      }

      router.replace("/home");
    }

    handleAuthCallback();
  }, [searchParams, router]);

  return <p className="text-sm text-hive-slate">Signing in...</p>;
}

export default function AuthCallbackPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-honeycomb">
      <Suspense fallback={<p className="text-sm text-hive-slate">Loading...</p>}>
        <CallbackHandler />
      </Suspense>
    </div>
  );
}