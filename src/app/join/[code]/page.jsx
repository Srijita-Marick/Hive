import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";

export default async function JoinPage({ params }) {
  const { code } = await params;
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${ROUTES.LOGIN}?invite=${encodeURIComponent(code)}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  if (profile?.group_id) {
    redirect(ROUTES.GROUP);
  }

  const { error } = await supabase.rpc("join_group_by_invite", { invite: code });

  if (error) {
    redirect(`${ROUTES.GROUP}?error=${encodeURIComponent("Invalid or expired invite link")}`);
  }

  redirect(ROUTES.GROUP);
}
