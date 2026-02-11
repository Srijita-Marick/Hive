import { createSupabaseServer } from "@/lib/supabase/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, avatar_url")
    .eq("id", user.id)
    .single();

  return (
    <PageWrapper title="Settings">
      <SettingsForm profile={profile} />
    </PageWrapper>
  );
}
