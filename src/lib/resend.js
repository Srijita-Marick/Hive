import { Resend } from "resend";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export async function sendEmail({ to, subject, html }) {
  if (!resend) {
    const message = "RESEND_API_KEY is not configured";
    console.error("[email]", message, { to, subject });
    throw new Error(message);
  }

  const result = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Hive <onboarding@resend.dev>",
    to,
    subject,
    html,
  });

  if (result.error) {
    console.error("[email] Resend API error:", result.error, { to, subject });
    throw new Error(result.error.message || "Failed to send email");
  }

  console.log("[email] sent", { to, subject, id: result.data?.id });
  return result;
}