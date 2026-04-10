"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { sendChatNotificationEmail } from "@/lib/emails/chat-notification";

export async function createChat(formData) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error };

  const name = formData.get("name");
  const type = formData.get("type");
  const members = JSON.parse(formData.get("members") || "[]");

  const { data: { user } } = await auth.supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  if (type === "direct" && members.length === 1) {
    const otherUserId = members[0];

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("group_id")
      .eq("id", user.id)
      .single();

    const { data: directConvos } = await auth.supabase
      .from("conversations")
      .select("id")
      .eq("type", "direct")
      .eq("group_id", profile.group_id);

    if (directConvos && directConvos.length > 0) {
      for (const convo of directConvos) {
        const { data: participants } = await auth.supabase
          .from("conversation_participants")
          .select("user_id")
          .eq("conversation_id", convo.id);

        if (participants && participants.length === 2) {
          const userIds = participants.map(p => p.user_id);
          if (userIds.includes(user.id) && userIds.includes(otherUserId)) {
            revalidatePath("/chat");
            return { success: true, conversationId: convo.id };
          }
        }
      }
    }
  }

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("group_id")
    .eq("id", user.id)
    .single();

  const { data: conversation, error: convError } = await auth.supabase
    .from("conversations")
    .insert({ name, type, group_id: profile.group_id })
    .select()
    .single();

  if (convError) return { error: convError.message };

  const participantRecords = [
    { conversation_id: conversation.id, user_id: user.id },
    ...members.map(userId => ({ conversation_id: conversation.id, user_id: userId }))
  ];

  const { error: participantError } = await auth.supabase
    .from("conversation_participants")
    .insert(participantRecords);

  if (participantError) return { error: participantError.message };

  revalidatePath("/chat");
  return { success: true };
}

export async function sendMessage(formData) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error };

  const content = formData.get("message");
  const conversationId = formData.get("conversationId");

  if (!content?.trim()) return { error: "Message cannot be empty" };
  if (!conversationId) return { error: "No conversation selected" };

  const { error } = await auth.supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: auth.user.id,
      content: content.trim(),
    });

  if (error) return { error: error.message };

  // --- Email notifications ---
  // Only email participants who haven't read the conversation in 15+ minutes.
  // MessageFeed updates last_read_at client-side whenever a message arrives,
  // so anyone actively watching the chat will have a fresh timestamp and be skipped.
  const INACTIVE_MS = 15 * 60 * 1000;
  const now = new Date();

  const { data: conversation } = await auth.supabase
    .from("conversations")
    .select("name, type")
    .eq("id", conversationId)
    .single();

  const { data: senderProfile } = await auth.supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", auth.user.id)
    .single();

  const senderName = senderProfile?.full_name || senderProfile?.email || "A roommate";

  // Get all other participants with their last_read_at and profile
  const { data: participants } = await auth.supabase
    .from("conversation_participants")
    .select("user_id, last_read_at, profiles(full_name, email)")
    .eq("conversation_id", conversationId)
    .neq("user_id", auth.user.id);

  for (const participant of participants ?? []) {
    const lastRead = participant.last_read_at ? new Date(participant.last_read_at) : null;
    const isInactive = !lastRead || (now - lastRead) > INACTIVE_MS;

    // Skip anyone who has been active recently — they're looking at the chat
    if (!isInactive) continue;

    const profile = participant.profiles;
    if (!profile?.email) continue;

    const conversationName =
      conversation?.type === "direct"
        ? senderName
        : conversation?.name || "Group Chat";

    // Fire and forget — don't block the message send on email delivery
    sendChatNotificationEmail({
      recipientName: profile.full_name || profile.email,
      recipientEmail: profile.email,
      senderName,
      conversationName,
      messagePreview: content.trim(),
      conversationId,
    }).catch((err) => console.error("[chat notification]", err));
  }

  revalidatePath("/chat");
  return { success: true };
}

export async function leaveChat(conversationId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error };

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", auth.user.id)
    .single();

  const name = profile?.full_name || profile?.email || "Someone";

  await auth.supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: auth.user.id,
      content: `${name} has left the chat.`,
    });

  const { error } = await auth.supabase
    .from("conversation_participants")
    .delete()
    .eq("conversation_id", conversationId)
    .eq("user_id", auth.user.id);

  if (error) return { error: error.message };

  revalidatePath("/chat");
  redirect("/chat");
  return { success: true };
}

export async function startDirectChatWithUser(otherUserId) {
  const auth = await getAuthenticatedUser();
  if (auth.error) return { error: auth.error };

  const currentUserId = auth.user.id;

  if (!otherUserId || otherUserId === currentUserId) {
    return { error: "Invalid user" };
  }

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("group_id")
    .eq("id", currentUserId)
    .single();

  const currentGroupId = profile?.group_id || null;

  let convoQuery = auth.supabase
    .from("conversations")
    .select("id, type");

  if (currentGroupId) {
    convoQuery = convoQuery.eq("group_id", currentGroupId);
  } else {
    convoQuery = convoQuery.is("group_id", null);
  }

  const { data: directConvos } = await convoQuery.eq("type", "direct");

  if (directConvos?.length) {
    for (const convo of directConvos) {
      const { data: participants } = await auth.supabase
        .from("conversation_participants")
        .select("user_id")
        .eq("conversation_id", convo.id);

      if (participants && participants.length === 2) {
        const ids = participants.map((p) => p.user_id);
        if (ids.includes(currentUserId) && ids.includes(otherUserId)) {
          redirect(`/chat?conversation=${convo.id}`);
        }
      }
    }
  }

  const { data: conversation, error: convError } = await auth.supabase
    .from("conversations")
    .insert({
      name: null,
      type: "direct",
      group_id: currentGroupId,
    })
    .select()
    .single();

  if (convError) return { error: convError.message };

  const { error: participantError } = await auth.supabase
    .from("conversation_participants")
    .insert([
      { conversation_id: conversation.id, user_id: currentUserId },
      { conversation_id: conversation.id, user_id: otherUserId },
    ]);

  if (participantError) return { error: participantError.message };

  revalidatePath("/chat");
  redirect(`/chat?conversation=${conversation.id}`);
}