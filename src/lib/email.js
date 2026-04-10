import { readFileSync } from "fs";
import { join } from "path";
import { sendEmail } from "./resend";

function loadTemplate(name, variables) {
  const path = join(process.cwd(), "src/lib/email-templates", `${name}.html`);
  let html = readFileSync(path, "utf-8");

  for (const [key, value] of Object.entries(variables)) {
    html = html.replaceAll(`{{${key}}}`, value);
  }

  return html;
}

export async function sendGroupInvite({ to, inviterName, groupName, inviteCode }) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hive-roomies.com";

  const html = loadTemplate("group-invite", {
    inviterName,
    groupName,
    inviteCode,
    appUrl,
  });

  return sendEmail({
    to,
    subject: `${inviterName} invited you to ${groupName} on Hive`,
    html,
  });
}

export async function sendSubletterInvite({
  to,
  inviterName,
  subletterName,
  groupName,
  inviteCode,
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hive-roomies.com";
  const joinUrl = `${appUrl}/subletter?invite=${inviteCode}`;

  const html = loadTemplate("subletter-invite", {
    inviterName,
    subletterName,
    groupName,
    inviteCode,
    appUrl,
    joinUrl,
  });

  return sendEmail({
    to,
    subject: `${inviterName} invited you to be a subletter on Hive`,
    html,
  });
}