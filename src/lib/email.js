import { readFileSync } from "fs";
import { join } from "path";
import { sendEmail } from "./resend";

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function loadTemplate(name, variables = {}) {
  const path = join(process.cwd(), "src/lib/email-templates", `${name}.html`);
  let html = readFileSync(path, "utf-8");

  // Process conditional blocks first: {{#if key}}...{{/if}}
  html = html.replace(/\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, key, content) => {
    return variables[key] ? content : "";
  });

  for (const [key, value] of Object.entries(variables)) {
    const replacement = escapeHtml(value);
    html = html.replaceAll(`{{${key}}}`, replacement);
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

