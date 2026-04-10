import { sendEmail } from "@/lib/send-email";

export async function sendChoreAssignedEmail({
  assigneeName,
  assigneeEmail,
  choreTitle,
  choreDescription,
  dueDate,
}) {
  if (!assigneeEmail) return;

  const dueDateStr = dueDate
    ? new Date(dueDate + "T12:00:00").toLocaleDateString("en-CA", {
        weekday: "long", month: "long", day: "numeric",
      })
    : null;

  await sendEmail({
    to: assigneeEmail,
    subject: `You've been assigned a chore: ${choreTitle}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;color:#1a2e4a">
        <h2>🧹 New chore assigned to you</h2>
        <p>Hey ${assigneeName},</p>
        <p>A chore has been assigned to you:</p>
        <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin:16px 0">
          <strong style="font-size:16px">${choreTitle}</strong>
          ${choreDescription ? `<p style="color:#555;margin:8px 0 0">${choreDescription}</p>` : ""}
          ${dueDateStr ? `<p style="margin:8px 0 0;color:#555">📅 Due: <strong>${dueDateStr}</strong></p>` : ""}
        </div>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/chores"
           style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">
          View in Hive
        </a>
        <p style="color:#888;font-size:12px;margin-top:24px">— The Hive Team</p>
      </div>
    `,
  });
}