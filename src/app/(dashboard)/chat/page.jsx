import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";


export default async function ChatPage() {
  const supabase = await createSupabaseServer();
  const { date: {user}} = await supabase.auth.getUser();

  const {data: profile} = await supabase
    .from("profilea")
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
              <CardContent className="flex-1 overflow-y-auto p-4">
                <span className="text-lg text-hive-slate">Your Contacts</span>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="flex-1 overflow-y-auto p-4">
                <span className="text-lg text-hive-slate">Message Display</span>
              </CardContent>
            </Card>
          </div>

        </div>
    </PageWrapper>
  );
}

