"use client";

import { useEffect, useRef, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { sendMessage } from "@/app/(dashboard)/chat/action";

export function MessageFeed({ initialMessages, conversationId, conversationName, currentUserId, isGroup, participants }) {
  const [messages, setMessages] = useState(initialMessages || []);
  const bottomRef = useRef(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
  );

  useEffect(() => {
    setMessages(initialMessages || []);
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          setMessages((prev) => {
            if (prev.find((m) => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [conversationId]);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const content = form.message.value.trim();
    if (!content) return;

    form.message.value = "";

    const formData = new FormData(form);
    formData.set("message", content);
    await sendMessage(formData);
  }

  return (
    <>
      {isGroup && (
        <p className="text-xs text-hive-slate mb-3">
          {participants?.map((p) => p.profiles?.full_name || p.profiles?.email).join(", ")}
        </p>
      )}

      <div className="flex-1 overflow-y-auto mb-3 space-y-3">
        {messages?.length ? (
          messages.map((m, index) => {
            const isMe = m.sender_id === currentUserId;
            const prevMessage = messages[index - 1];
            const showName = !isMe && m.sender_id !== prevMessage?.sender_id;
            const senderName = m.profiles?.full_name || m.profiles?.email || "Unknown";
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                {showName && <span className="text-xs text-hive-slate mb-1">{senderName}</span>}
                <div className={`px-4 py-2 rounded-2xl text-sm max-w-[75%] ${
                  isMe ? "bg-hive-honey text-white" : "bg-hive-cream text-hive-navy"
                }`}>
                  {m.content}
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-sm text-hive-slate">Hive messages are not end-to-end encrypted. Do not share sensitive data.</p>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 mt-auto">
        <input type="hidden" name="conversationId" value={conversationId} />
        <input
          name="message"
          placeholder={`Message ${conversationName}...`}
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-hive-honey"
        />
        <button
          type="submit"
          className="bg-hive-honey text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-hive-amber transition-colors"
        >
          Send
        </button>
      </form>
    </>
  );
}