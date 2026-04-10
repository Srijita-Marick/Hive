import { createSupabaseCron } from "@/lib/supabase-cron";
import { sendEmail } from "@/lib/send-email";

export const runtime = "nodejs";

export async function GET(request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createSupabaseCron();

  const { data: splits } = await supabase
    .from("expense_splits")
    .select(`
      id, amount, settled,
      expense:expenses(
        id, title, amount,
        payer:profiles!expenses_paid_by_fkey(id, full_name, email)
      ),
      debtor:profiles!expense_splits_user_id_fkey(id, full_name, email)
    `)
    .eq("settled", false);

  if (!splits?.length) return Response.json({ ok: true, sent: 0 });

  // Group by debtor
  const byDebtor = {};
  for (const split of splits) {
    const debtor = split.debtor;
    if (!debtor?.email || !split.expense) continue;
    if (debtor.id === split.expense.payer?.id) continue; // skip payer's own split

    if (!byDebtor[debtor.id]) byDebtor[debtor.id] = { debtor, splits: [] };
    byDebtor[debtor.id].splits.push(split);
  }

  let sent = 0;

  for (const { debtor, splits: debtorSplits } of Object.values(byDebtor)) {
    const total = debtorSplits.reduce((sum, s) => sum + Number(s.amount), 0);

    const rows = debtorSplits.map((s) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0">${s.expense.title}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;color:#555">
          ${s.expense.payer?.full_name ?? "a roommate"}
        </td>
        <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600">
          $${Number(s.amount).toFixed(2)}
        </td>
      </tr>
    `).join("");

    await sendEmail({
      to: debtor.email,
      subject: `Reminder: you have $${total.toFixed(2)} in unsettled expenses`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:auto;color:#1a2e4a">
          <h2>💸 Weekly expense reminder</h2>
          <p>Hey ${debtor.full_name},</p>
          <p>You have outstanding balances with your roommates:</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0">
            <thead>
              <tr style="background:#fcd34d">
                <th style="padding:10px 12px;text-align:left">Expense</th>
                <th style="padding:10px 12px;text-align:left">Paid by</th>
                <th style="padding:10px 12px;text-align:right">Your share</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
            <tfoot>
              <tr style="background:#fffbeb">
                <td colspan="2" style="padding:10px 12px;font-weight:700">Total owed</td>
                <td style="padding:10px 12px;text-align:right;font-weight:700">$${total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/expenses"
             style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">
            Settle up in Hive
          </a>
          <p style="color:#888;font-size:12px;margin-top:24px">— The Hive Team</p>
        </div>
      `,
    });
    sent++;
  }

  return Response.json({ ok: true, sent });
}