import { sendEmail } from "@/lib/send-email";
import { loadTemplate } from "@/lib/email";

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
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hive-roomies.com";

  const html = loadTemplate("chore-assigned", {
    assigneeName: assigneeName || "there",
    choreTitle: choreTitle || "A new chore",
    choreDescription: choreDescription || "",
    dueDateStr,
    appUrl,
  });

  await sendEmail({
    to: assigneeEmail,
    subject: `You've been assigned a chore: ${choreTitle}`,
    html,
  });
}
