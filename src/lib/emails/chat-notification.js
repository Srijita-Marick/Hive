import { sendEmail } from "@/lib/send-email";
import { loadTemplate } from "@/lib/email";

/**
 * Sends a "you have a new message" email to participants who haven't
 * read the conversation in the last 15 minutes.
 */
export async function sendChatNotificationEmail({
  recipientName,
  recipientEmail,
  senderName,
  conversationName,
  messagePreview,
  conversationId,
}) {
  if (!recipientEmail) return;

  const preview =
    messagePreview && messagePreview.length > 200
      ? messagePreview.slice(0, 200) + "…"
      : messagePreview || "";

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hive-roomies.com";

  const html = loadTemplate("chat-notification", {
    recipientName: recipientName || "there",
    senderName: senderName || "A roommate",
    conversationName: conversationName || "your group",
    messagePreview: preview,
    conversationId: conversationId || "",
    appUrl,
  });

  await sendEmail({
    to: recipientEmail,
    subject: `${senderName} sent you a message`,
    html,
  });
}
