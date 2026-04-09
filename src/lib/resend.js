import { Resend } from "resend";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export async function sendEmail({ to, subject, html }) {
  if (!resend) {
    console.warn("[email disabled] Missing RESEND_API_KEY. Would send:", {
      to,
      subject,
    });
    return { data: null, error: null };
  }

  const result = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Hive <onboarding@resend.dev>",
    to,
    subject,
    html,
  });

  console.log("RESEND RESULT:", result);
  return result;
}