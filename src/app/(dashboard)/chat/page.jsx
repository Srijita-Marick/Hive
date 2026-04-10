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
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  const { data: members } = profile?.group_id
    ? await supabase
        .from("group_members")
        .select("user_id, profiles(full_name, email)")
        .eq("group_id", profile.group_id)
    : { data: [] };

  const params = await searchParams;
  const selectedConversationId = params?.conversation ?? null;

  if (selectedConversationId) {
    await supabase
      .from("conversation_participants")
      .update({ last_read_at: new Date().toISOString() })
      .eq("conversation_id", selectedConversationId)
      .eq("user_id", user.id);
  }

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("conversation_id, user_id, last_read_at")
    .eq("user_id", user.id);

  const conversationIds = participantRows?.map((p) => p.conversation_id) || [];

  const { data: rawConversations } = conversationIds.length
    ? await supabase
        .from("conversations")
        .select("*, messages(created_at, sender_id)")
        .in("id", conversationIds)
    : { data: [] };

  const { data: allParticipants } = conversationIds.length
    ? await supabase
        .from("conversation_participants")
        .select("conversation_id, user_id, profiles(full_name, email)")
        .in("conversation_id", conversationIds)
    : { data: [] };

  const conversations = (rawConversations || [])
    .map((c) => {
      const convoParticipants =
        allParticipants?.filter((p) => p.conversation_id === c.id) || [];

      const displayName = getConversationName(c, convoParticipants, user.id);
      const latestMessage =
        c.messages?.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )[0];

      const myParticipant = participantRows?.find(
        (p) => p.conversation_id === c.id
      );

      const lastReadAt = myParticipant?.last_read_at;
      const hasUnread = latestMessage
        ? new Date(latestMessage.created_at) > new Date(lastReadAt) &&
          latestMessage.sender_id !== user.id
        : false;

      return {
        ...c,
        display_name: displayName,
        has_unread: hasUnread,
      };
    })
    .sort((a, b) => {
      const aLatest =
        a.messages?.sort(
          (x, y) => new Date(y.created_at) - new Date(x.created_at)
        )[0]?.created_at ?? a.created_at;

      const bLatest =
        b.messages?.sort(
          (x, y) => new Date(y.created_at) - new Date(x.created_at)
        )[0]?.created_at ?? b.created_at;

      return new Date(bLatest) - new Date(aLatest);
    });

  const finalSelectedId = selectedConversationId ?? conversations?.[0]?.id;
  const selectedConversation = conversations?.find((c) => c.id === finalSelectedId);

  const { data: messages } = finalSelectedId
    ? await supabase
        .from("messages")
        .select("*, profiles(full_name, email)")
        .eq("conversation_id", finalSelectedId)
        .order("created_at", { ascending: true })
    : { data: [] };

  const participants =
    allParticipants?.filter((p) => p.conversation_id === finalSelectedId) || [];

  return (
    <PageWrapper title="Chat">
      <div className="space-y-6">
        <div className="flex justify-end">
          <ChatForm members={members || []} currentUserId={user.id} />
        </div>

        <div className="grid h-[calc(100vh-220px)] gap-4 sm:grid-cols-2">
          <Card
            className={`flex flex-col overflow-hidden ${
              selectedConversationId ? "hidden sm:flex" : "flex"
            }`}
          >
            <CardContent className="flex-1 space-y-2 overflow-y-auto p-4 pt-0">
              {conversations?.length ? (
                conversations.map((c) => (
                  <Link
                    key={c.id}
                    href={`/chat?conversation=${c.id}`}
                    className={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${
                      finalSelectedId === c.id
                        ? "bg-hive-honey text-white"
                        : "bg-hive-wax text-hive-navy hover:bg-hive-honey/20"
                    }`}
                  >
                    <span>{c.display_name}</span>
                    {c.has_unread && finalSelectedId !== c.id && (
                      <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-hive-info" />
                    )}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-hive-slate">No chats yet.</p>
              )}
            </CardContent>
          </Card>

          <Card
            className={`flex flex-col overflow-hidden ${
              selectedConversationId ? "flex" : "hidden sm:flex"
            }`}
          >
            <CardContent className="flex h-full flex-col overflow-hidden p-4 pt-0">
              {selectedConversation ? (
                <>
                  <div className="mb-3 flex items-center justify-between rounded-lg bg-hive-navy px-4 py-3">
                    <Link
                      href="/chat"
                      className="mr-3 text-lg font-bold text-amber-400 hover:text-amber-300 sm:hidden"
                    >
                      ←
                    </Link>
                    <p className="flex-1 text-base font-serif font-extrabold tracking-wider text-amber-400">
                      {getConversationName(selectedConversation, participants, user.id)}
                    </p>
                    {selectedConversation.type === "group" && (
                      <form
                        action={async () => {
                          "use server";
                          await leaveChat(finalSelectedId);
                        }}
                      >
                        <button
                          type="submit"
                          className="rounded border border-red-400 px-2 py-1 text-xs font-medium text-red-400 transition-colors hover:border-red-600 hover:text-red-600"
                        >
                          Leave Chat
                        </button>
                      </form>
                    )}
                  </div>

                  <MessageFeed
                    initialMessages={messages}
                    conversationId={finalSelectedId}
                    conversationName={getConversationName(
                      selectedConversation,
                      participants,
                      user.id
                    )}
                    currentUserId={user.id}
                    isGroup={selectedConversation.type === "group"}
                    participants={participants}
                  />
                </>
              ) : (
                <p className="text-sm text-hive-slate">
                  Select a chat to view messages
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
}