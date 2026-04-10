import { createSupabaseCron } from "@/lib/supabase-cron";
import { sendEmail } from "@/lib/send-email";

export const runtime = "nodejs";

export async function GET(request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createSupabaseCron();
  const todayISO = new Date().toISOString().split("T")[0];

  const { data: overdueChores } = await supabase
    .from("chores")
    .select(`
      id, title, description, due_date,
      assigned_profile:profiles!chores_assigned_to_fkey(id, full_name, email)
    `)
    .lt("due_date", todayISO)
    .neq("status", "completed")
    .not("assigned_to", "is", null);

  let sent = 0;

  for (const chore of overdueChores ?? []) {
    const person = chore.assigned_profile;
    if (!person?.email) continue;

    const dueDate = new Date(chore.due_date + "T12:00:00").toLocaleDateString("en-CA", {
      weekday: "long", month: "long", day: "numeric",
    });

    await sendEmail({
      to: person.email,
      subject: `Overdue chore: ${chore.title}`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;color:#1a2e4a">
          <h2>⏰ Overdue chore</h2>
          <p>Hey ${person.full_name},</p>
          <p>This chore was due on <strong>${dueDate}</strong> and still hasn't been completed:</p>
          <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin:16px 0">
            <strong style="font-size:16px">${chore.title}</strong>
            ${chore.description ? `<p style="color:#555;margin:8px 0 0">${chore.description}</p>` : ""}
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/chores"
             style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">
            View in Hive
          </a>
          <p style="color:#888;font-size:12px;margin-top:24px">— The Hive Team</p>
        </div>
      `,
    });
    sent++;
  }

  return Response.json({ ok: true, sent });
}