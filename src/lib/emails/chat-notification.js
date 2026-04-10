import { sendEmail } from "@/lib/send-email";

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

  await sendEmail({
    to: recipientEmail,
    subject: `${senderName} sent you a message`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;color:#1a2e4a">
        <h2>💬 New message from ${senderName}</h2>
        <p>Hey ${recipientName},</p>
        <p>You have a new message in <strong>${conversationName}</strong>:</p>

        <div style="background:#fffbeb;border-left:3px solid #f59e0b;padding:12px 16px;margin:16px 0;border-radius:0 8px 8px 0">
          <p style="margin:0;color:#333;font-style:italic">
            "${messagePreview.length > 200 ? messagePreview.slice(0, 200) + "…" : messagePreview}"
          </p>
        </div>

        <a href="${process.env.NEXT_PUBLIC_APP_URL}/chat?conversation=${conversationId}"
           style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">
          Open Chat
        </a>

        <p style="color:#888;font-size:12px;margin-top:24px">
          You're receiving this because you haven't viewed this chat recently.<br/>
          — The Hive Team
        </p>
      </div>
    `,
  });
}