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

// Cache loaded templates in-memory so we don't re-read on every send.
const templateCache = new Map();

function readTemplate(name) {
  if (templateCache.has(name)) return templateCache.get(name);

  // Try multiple locations so this works in dev, standalone build, and Vercel.
  const candidates = [
    join(process.cwd(), "src/lib/email-templates", `${name}.html`),
    join(process.cwd(), ".next/server/src/lib/email-templates", `${name}.html`),
    join(process.cwd(), ".next/standalone/src/lib/email-templates", `${name}.html`),
  ];

  for (const path of candidates) {
    try {
      const content = readFileSync(path, "utf-8");
      templateCache.set(name, content);
      return content;
    } catch {
      // try next candidate
    }
  }

  throw new Error(`Email template not found: ${name}`);
}

export function loadTemplate(name, variables = {}) {
  let html = readTemplate(name);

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

