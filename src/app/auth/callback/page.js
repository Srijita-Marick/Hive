"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("code");
    const error = searchParams.get("error");
    const inviteCode = searchParams.get("invite");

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
        await joinWithInvite(inviteCode);
        router.replace("/group");
      } else {
        router.replace("/home");
      }
    });
  }, [searchParams, router]);

  return <p className="text-sm text-hive-slate">Signing in...</p>;
}

async function joinWithInvite(inviteCode) {
  const { data: groupId } = await supabase.rpc("lookup_group_by_invite_code", {
    code: inviteCode,
  });

  if (!groupId) return;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error: memberError } = await supabase
    .from("group_members")
    .insert({ group_id: groupId, user_id: user.id, role: "member" });

  if (memberError) return;

  await supabase
    .from("profiles")
    .update({ group_id: groupId })
    .eq("id", user.id);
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
