import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";
import { ROUTES } from "@/lib/constants";


export default async function ChatPage() {
  const supabase = await createSupabaseServer();
  const { data: {user}} = await supabase.auth.getUser();

  const {data: profile} = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

    const { data: members } = await supabase
    .from("group_members")
    .select("user_id, profiles(full_name, email)")
    .eq("group_id", profile.group_id);

  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">

        <div className="flex justify-end">
          <ChatForm />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <Card>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-2">
              {members?.map((m) => (
                <div
                  key={m.user_id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-hive-cream hover:bg-hive-honey/20 cursor-pointer"
                >
                  <span className="text-sm font-medium text-hive-navy">
                    {m.profiles?.full_name || m.profiles?.email || "Unknown"}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex-1 overflow-y-auto p-4">
              <p className="text-sm text-hive-slate">Select a contact to view messages</p>
            </CardContent>
          </Card>

        </div>
      </div>
    </PageWrapper>
  );
}

