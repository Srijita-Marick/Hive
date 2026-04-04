import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";
import { ROUTES } from "@/lib/constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";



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

          <Tabs defaultValue={members?.[0]?.user_id} orientation="vertical">
            <TabsList className="flex flex-col h-full w-full gap-1 bg-transparent">
              {members?.map((m) => {
                const name = m.profiles?.full_name || m.profiles?.email || "Unknown";
                return (
                  <TabsTrigger
                    key={m.user_id}
                    value={m.user_id}
                    className="w-full justify-start px-4 py-3 rounded-lg data-[state=active]:bg-hive-honey data-[state=active]:text-white"
                  >
                    {name}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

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

