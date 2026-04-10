"use client";

import { Suspense, useEffect, useRef } from "react";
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
  const didFinishRef = useRef(false);

  useEffect(() => {
    let subscription;
    let timeoutId;

    async function finish(session, inviteCode) {
      if (didFinishRef.current) return;
      didFinishRef.current = true;

      if (subscription) subscription.unsubscribe();
      if (timeoutId) clearTimeout(timeoutId);

      if (inviteCode && session) {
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

    async function handleAuthCallback() {
      const urlError = searchParams.get("error");
      const inviteCode = getInviteCode(searchParams);

      if (urlError) {
        router.replace(`/login?error=${encodeURIComponent(urlError)}`);
        return;
      }

      // Subscribe first so we never miss the SIGNED_IN event
      const subResult = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" && session) {
          finish(session, inviteCode);
        }
      });
      subscription = subResult.data.subscription;

      // If Supabase already stored a session (from URL hash or previous login), use it
      const { data: existing } = await supabase.auth.getSession();
      if (existing.session) {
        finish(existing.session, inviteCode);
        return;
      }

      // Signup / email confirmation flow — ?token_hash=xxx&type=signup|magiclink|recovery|invite|email_change
      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type");
      if (tokenHash && type) {
        const { data: verified, error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type,
        });
        if (verifyError) {
          if (subscription) subscription.unsubscribe();
          if (timeoutId) clearTimeout(timeoutId);
          router.replace("/login?error=auth_failed");
          return;
        }
        if (verified?.session) {
          finish(verified.session, inviteCode);
          return;
        }
      }

      // PKCE flow — explicitly exchange ?code= for a session
      const code = searchParams.get("code");
      if (code) {
        const { data: exchanged, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (subscription) subscription.unsubscribe();
          if (timeoutId) clearTimeout(timeoutId);
          router.replace("/login?error=auth_failed");
          return;
        }
        if (exchanged?.session) {
          finish(exchanged.session, inviteCode);
          return;
        }
      }

      // Fallback: wait up to 6s for onAuthStateChange to fire
      timeoutId = setTimeout(async () => {
        if (didFinishRef.current) return;
        const { data: late } = await supabase.auth.getSession();
        if (late.session) {
          finish(late.session, inviteCode);
        } else {
          if (subscription) subscription.unsubscribe();
          router.replace("/login?error=missing_session");
        }
      }, 6000);
    }

    handleAuthCallback();

    return () => {
      if (subscription) subscription.unsubscribe();
      if (timeoutId) clearTimeout(timeoutId);
    };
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
