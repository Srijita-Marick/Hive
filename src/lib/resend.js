// Example:
//   await sendEmail({
//     to: "user@example.com",
//     subject: "Welcome to HiveRoomies",
//     html: "<h1>Welcome!</h1><p>Your account is ready.</p>",
//   });
import { Resend } from "resend";

const RESEND_API_KEY = process.env.RESEND_API_KEY;

// Only create client if key exists
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export async function sendEmail({ to, subject, html }) {
  // In dev, just log instead of crashing
  if (!resend) {
    console.warn("[email disabled] Missing RESEND_API_KEY. Would send:", {
      to,
      subject,
    });
    return { data: null, error: null };
  }

  return await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Hive <onboarding@resend.dev>",
    to,
    subject,
    html,
  });
}


