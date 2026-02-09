// Example:
//   await sendEmail({
//     to: "user@example.com",
//     subject: "Welcome to HiveRoomies",
//     html: "<h1>Welcome!</h1><p>Your account is ready.</p>",
//   });
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html }) {
  const { data, error } = await resend.emails.send({
    from: "HiveRoomies <noreply@hive-roomies.com>",
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
