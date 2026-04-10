import { createSupabaseCron } from "@/lib/supabase-cron";
import { sendEmail } from "@/lib/send-email";

export const runtime = "nodejs";

export async function GET(request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createSupabaseCron();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().split("T")[0];

  const { data: events } = await supabase
    .from("calendar_events")
    .select("id, name, start_date, start_time, end_time, description, group_id")
    .eq("start_date", tomorrowISO);

  if (!events?.length) return Response.json({ ok: true, sent: 0 });

  let sent = 0;

  for (const event of events) {
    const { data: members } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("group_id", event.group_id);

    const dateStr = new Date(tomorrowISO + "T12:00:00").toLocaleDateString("en-CA", {
      weekday: "long", month: "long", day: "numeric",
    });

    const timeStr = event.start_time
      ? formatTime(event.start_time) + (event.end_time ? ` – ${formatTime(event.end_time)}` : "")
      : "All day";

    for (const member of members ?? []) {
      if (!member.email) continue;

      await sendEmail({
        to: member.email,
        subject: `Tomorrow: ${event.name}`,
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:auto;color:#1a2e4a">
            <h2>📅 Event tomorrow</h2>
            <p>Hey ${member.full_name},</p>
            <p>Just a heads-up — you have an event tomorrow:</p>
            <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin:16px 0">
              <strong style="font-size:18px">${event.name}</strong>
              <p style="margin:8px 0 0;color:#555">
                📆 ${dateStr}<br/>
                🕐 ${timeStr}
              </p>
              ${event.description ? `<p style="margin:8px 0 0;color:#555">${event.description}</p>` : ""}
            </div>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/calendar"
               style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">
              View Calendar
            </a>
            <p style="color:#888;font-size:12px;margin-top:24px">— The Hive Team</p>
          </div>
        `,
      });
      sent++;
    }
  }

  return Response.json({ ok: true, sent });
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${m} ${ampm}`;
}