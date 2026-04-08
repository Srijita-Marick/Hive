"use client";
import { useState } from "react";

export function MessageFeed({ initialMessages, conversationName, currentUserId }) {
  const [messages] = useState(initialMessages || []);

  return (
    <div className="flex flex-col h-[500px] border p-4">
      <h2 className="font-bold mb-4">Chatting with {conversationName}</h2>
      <div className="flex-1 overflow-y-auto space-y-3">
        {messages.map((m) => {
          const isMe = m.sender_id === currentUserId;
          return (
            <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div className={`px-4 py-2 rounded-2xl text-sm ${isMe ? "bg-blue-500 text-white" : "bg-gray-200"}`}>
                {m.content}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}