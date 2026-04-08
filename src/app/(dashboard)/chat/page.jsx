import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";
import Link from "next/link";

export default async function ChatPage({ searchParams }) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  const { data: members } = await supabase
    .from("group_members")
    .select("user_id, profiles(full_name, email)")
    .eq("group_id", profile.group_id);

  const { data: conversations } = await supabase
    .from("conversations")
    .select("*")
    .eq("group_id", profile.group_id);

  const params = await searchParams;
  const selectedConversationId = params?.conversation ?? conversations?.[0]?.id;
  const selectedConversation = conversations?.find((c) => c.id === selectedConversationId);
  
  const { data: messages } = selectedConversationId ? await supabase
    .from("messages")
    .select("*, profiles(full_name, email)")
    .eq("conversation_id", selectedConversationId)
    .order("created_at", { ascending: true }) : { data: [] };

  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">

        <div className="flex justify-end">
          <ChatForm members={members || []} currentUserId={user.id} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <Card>
            <CardContent className="p-4 space-y-1">
              {conversations?.map((c) => (
              <Link
                key={c.id}
                href={`/chat?conversation=${c.id}`}
                className={`block w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  params?.conversation === c.id
                    ? "bg-hive-honey text-white"
                    : "text-hive-navy hover:bg-hive-honey/20"
                }`}
              >
                {c.name}
              </Link>
            ))}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 flex flex-col gap-4 h-[calc(100vh-200px)]">
              {selectedConversation ? (
                <>
                  <p className="text-sm font-medium text-hive-navy border-b pb-2">
                    {selectedConversation.name}
                  </p>

                  <div className="flex-1 overflow-y-auto space-y-3">
                    {messages?.length ? (
                      messages.map((m) => {
                        const isMe = m.sender_id === user.id;
                        const senderName = m.profiles?.full_name || m.profiles?.email || "Unknown";
                        return (
                          <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            {!isMe && <span className="text-xs text-hive-slate mb-1">{senderName}</span>}
                            <div className={`px-4 py-2 rounded-2xl text-sm max-w-[75%] ${
                              isMe
                                ? "bg-hive-honey text-white"
                                : "bg-hive-cream text-hive-navy"
                            }`}>
                              {m.content}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-hive-slate">Hive messages are not end-to-end encrypted, don't send sensitive data.</p>
                      
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-hive-slate">Select a chat to view messages</p>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </PageWrapper>
  );
}