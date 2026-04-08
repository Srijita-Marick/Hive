"use client";
import { useState } from "react";

export function MessageFeed({ initialMessages, currentUserId, conversationName }) {
  const [messages] = useState(initialMessages || []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => {
          const isMe = m.sender_id === currentUserId;
          return (
            <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div className={`px-4 py-2 rounded-2xl text-sm max-w-[75%] ${
                isMe ? "bg-hive-honey text-white" : "bg-hive-cream text-hive-navy"
              }`}>
                {m.content}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}