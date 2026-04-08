import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";
import Link from "next/link";
import { MessageFeed } from "@/components/chat/message-feed";

function getConversationName(conversation, participants, currentUserId) {
  if (conversation.type === "direct") {
    const other = participants?.find((p) => p.user_id !== currentUserId);
    return other?.profiles?.full_name || other?.profiles?.email || "Direct Message";
  }
  return conversation.name;
}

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
    .select("*, conversation_participants!inner(user_id)")
    .eq("group_id", profile.group_id)
    .eq("conversation_participants.user_id", user.id);

  const { data: allParticipants } = await supabase
    .from("conversation_participants")
    .select("conversation_id, user_id, profiles(full_name, email)")
    .in("conversation_id", conversations?.map((c) => c.id) || []);

  const params = await searchParams;
  const selectedConversationId = params?.conversation ?? conversations?.[0]?.id;
  const selectedConversation = conversations?.find((c) => c.id === selectedConversationId);

  const { data: messages } = selectedConversationId ? await supabase
    .from("messages")
    .select("*, profiles(full_name, email)")
    .eq("conversation_id", selectedConversationId)
    .order("created_at", { ascending: true }) : { data: [] };

  const participants = allParticipants?.filter((p) => p.conversation_id === selectedConversationId);

  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">

        <div className="flex justify-end">
          <ChatForm members={members || []} currentUserId={user.id} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 h-[calc(100vh-220px)]">

          <Card className="flex flex-col overflow-hidden">
            <CardContent className="p-4 space-y-2 overflow-y-auto flex-1">
              {conversations?.map((c) => {
                const convoParticipants = allParticipants?.filter((p) => p.conversation_id === c.id);
                const displayName = getConversationName(c, convoParticipants, user.id);
                return (
                  <Link
                    key={c.id}
                    href={`/chat?conversation=${c.id}`}
                    className={`block w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      selectedConversationId === c.id
                        ? "bg-hive-honey text-white"
                        : "bg-hive-wax text-hive-navy hover:bg-hive-honey/20"
                    }`}
                  >
                    {displayName}
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <Card className="flex flex-col overflow-hidden">
            <CardContent className="p-4 flex flex-col h-full overflow-hidden">
              {selectedConversation ? (
                <>
                  <div className="bg-hive-navy rounded-lg px-4 py-3 mb-3">
                    <p className="text-base font-serif font-extrabold tracking-wider text-amber-400">
                      {getConversationName(selectedConversation, participants, user.id)}
                    </p>
                  </div>
                  <MessageFeed
                    initialMessages={messages}
                    conversationId={selectedConversationId}
                    conversationName={getConversationName(selectedConversation, participants, user.id)}
                    currentUserId={user.id}
                    isGroup={selectedConversation.type === "group"}
                    participants={participants}
                  />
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