"use client";

import { useEffect, useRef, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { sendMessage } from "@/app/(dashboard)/chat/action";

export function MessageFeed({ initialMessages, conversationId, conversationName, currentUserId }) {
  const [messages, setMessages] = useState(initialMessages || []); // Note: useState now uses setMessages
  const bottomRef = useRef(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
  );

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
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [conversationId, supabase]);

  return (
    <div className="flex flex-col h-full bg-white p-4">
      <div className="flex-1 overflow-y-auto mb-3 space-y-3">
        {messages.map((m) => (
           <div key={m.id}>{/* ... UI from Part 2 ... */}</div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Adding the form logic */}
      <form action={sendMessage} className="flex gap-2 mt-auto">
        <input type="hidden" name="conversationId" value={conversationId} />
        <input
          name="message"
          placeholder={`Message ${conversationName}...`}
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-hive-honey"
        />
        <button type="submit" className="bg-hive-honey text-white px-4 py-2 rounded-lg text-sm">
          Send
        </button>
      </form>
    </div>
  );
}