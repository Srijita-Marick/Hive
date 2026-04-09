import { PageWrapper } from "@/components/layout/page-wrapper";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatForm } from "@/components/chat/chat-form";
import Link from "next/link";
import { MessageFeed } from "@/components/chat/message-feed";
import { leaveChat } from "@/app/(dashboard)/chat/action";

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

  const params = await searchParams;
  const selectedConversationId = params?.conversation ?? null;

  if (selectedConversationId) {
    await supabase
      .from("conversation_participants")
      .update({ last_read_at: new Date().toISOString() })
      .eq("conversation_id", selectedConversationId)
      .eq("user_id", user.id);
  }

  const { data: rawConversations } = await supabase
    .from("conversations")
    .select("*, conversation_participants!inner(user_id, last_read_at), messages(created_at, sender_id)")
    .eq("group_id", profile.group_id)
    .eq("conversation_participants.user_id", user.id);

  const { data: allParticipants } = await supabase
    .from("conversation_participants")
    .select("conversation_id, user_id, profiles(full_name, email)")
    .in("conversation_id", rawConversations?.map((c) => c.id) || []);

  const conversations = rawConversations?.map((c) => {
    const convoParticipants = allParticipants?.filter((p) => p.conversation_id === c.id);
    const displayName = getConversationName(c, convoParticipants, user.id);
    const latestMessage = c.messages?.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
    const lastReadAt = c.conversation_participants?.[0]?.last_read_at;
    const hasUnread = latestMessage
      ? new Date(latestMessage.created_at) > new Date(lastReadAt) && latestMessage.sender_id !== user.id
      : false;
    return { ...c, display_name: displayName, has_unread: hasUnread };
  }).sort((a, b) => {
    const aLatest = a.messages?.sort((x, y) => new Date(y.created_at) - new Date(x.created_at))[0]?.created_at ?? a.created_at;
    const bLatest = b.messages?.sort((x, y) => new Date(y.created_at) - new Date(x.created_at))[0]?.created_at ?? b.created_at;
    return new Date(bLatest) - new Date(aLatest);
  });

  const finalSelectedId = selectedConversationId ?? conversations?.[0]?.id;
  const selectedConversation = conversations?.find((c) => c.id === finalSelectedId);

  const { data: messages } = finalSelectedId ? await supabase
    .from("messages")
    .select("*, profiles(full_name, email)")
    .eq("conversation_id", finalSelectedId)
    .order("created_at", { ascending: true }) : { data: [] };

  const participants = allParticipants?.filter((p) => p.conversation_id === finalSelectedId);

  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">

        <div className="flex justify-end">
          <ChatForm members={members || []} currentUserId={user.id} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 h-[calc(100vh-220px)]">

          <Card className="flex flex-col overflow-hidden">
            <CardContent className="p-4 space-y-2 overflow-y-auto flex-1">
              {conversations?.map((c) => (
                <Link
                  key={c.id}
                  href={`/chat?conversation=${c.id}`}
                  className={`flex items-center justify-between w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    finalSelectedId === c.id
                      ? "bg-hive-honey text-white"
                      : "bg-hive-wax text-hive-navy hover:bg-hive-honey/20"
                  }`}
                >
                  <span>{c.display_name}</span>
                  {c.has_unread && finalSelectedId !== c.id && (
                    <span className="h-2.5 w-2.5 rounded-full bg-hive-info flex-shrink-0" />
                  )}
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="flex flex-col overflow-hidden">
            <CardContent className="p-4 flex flex-col h-full overflow-hidden">
              {selectedConversation ? (
                <>
                  <div className="bg-hive-navy rounded-lg px-4 py-3 mb-3 flex items-center justify-between">
                    <p className="text-base font-serif font-extrabold tracking-wider text-amber-400">
                      {getConversationName(selectedConversation, participants, user.id)}
                    </p>
                    {selectedConversation.type === "group" && (
                      <form action={async () => {
                        "use server";
                        await leaveChat(finalSelectedId);
                      }}>
                        <button
                          type="submit"
                          className="text-xs font-medium text-red-400 hover:text-red-600 transition-colors border border-red-400 hover:border-red-600 rounded px-2 py-1"
                        >
                          Leave Chat
                        </button>
                      </form>
                    )}
                  </div>
                  <MessageFeed
                    initialMessages={messages}
                    conversationId={finalSelectedId}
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