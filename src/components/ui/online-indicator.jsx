"use client";

import { cn } from "@/lib/utils";
import { useGlobalPresence } from "@/components/providers/presence-provider";

export function OnlineIndicator({ userId, className }) {
  const onlineUsers = useGlobalPresence();
  const isOnline = onlineUsers.has(userId);

  return (
    <span
      className={cn(
        "h-2.5 w-2.5 rounded-full border-2 border-white",
        isOnline ? "bg-green-500" : "bg-gray-300",
        className
      )}
      title={isOnline ? "Online" : "Offline"}
    />
  );
}

export function OnlineCount({ userIds, className }) {
  const onlineUsers = useGlobalPresence();
  const count = userIds.filter((id) => onlineUsers.has(id)).length;

  return (
    <span className={cn("inline-flex items-center gap-1 text-xs", className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
      {count} online
    </span>
  );
}
