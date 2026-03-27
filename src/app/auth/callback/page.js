"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

function getInviteCode(searchParams) {
  // 1. URL param (if Supabase preserved it)
  const fromUrl = searchParams.get("invite");
  if (fromUrl) return fromUrl;

  // 2. Cookie (most reliable across page navigations)
  const match = document.cookie.match(/(?:^|;\s*)hive_invite=([^;]+)/);
  if (match) return match[1];

  // 3. localStorage fallback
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
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    // Read invite code BEFORE any async work
    const inviteCode = getInviteCode(searchParams);

    if (error) {
      router.replace(`/login?error=${encodeURIComponent(error)}`);
      return;
    }

    if (!code) {
      router.replace("/login?error=missing_code");
      return;
    }

    supabase.auth.exchangeCodeForSession(code).then(async ({ error }) => {
      if (error) {
        router.replace("/login?error=auth_failed");
        return;
      }

      if (inviteCode) {
        clearInviteCode();
        const { error: joinError } = await supabase.rpc(
          "join_group_by_invite",
          { invite: inviteCode }
        );
        if (joinError) {
          console.error("Failed to join group:", joinError.message);
        }
        router.replace("/group");
      } else {
        router.replace("/home");
      }
    });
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
