import { sendEmail } from "@/lib/send-email";

export async function sendExpenseAddedEmails({
  payerName,
  payerId,
  expenseTitle,
  totalAmount,
  splits,
}) {
  for (const split of splits) {
    const debtor = split.debtor;
    if (!debtor?.email || debtor.id === payerId) continue;

    await sendEmail({
      to: debtor.email,
      subject: `${payerName} added an expense: ${expenseTitle}`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;color:#1a2e4a">
          <h2>💰 New expense added</h2>
          <p>Hey ${debtor.full_name},</p>
          <p><strong>${payerName}</strong> added an expense that includes you:</p>
          <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:16px;margin:16px 0">
            <strong style="font-size:16px">${expenseTitle}</strong>
            <p style="margin:8px 0 0;color:#555">
              Total: <strong>$${Number(totalAmount).toFixed(2)}</strong><br/>
              Your share: <strong>$${Number(split.amount).toFixed(2)}</strong>
            </p>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/expenses"
             style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600">
            View Expenses
          </a>
          <p style="color:#888;font-size:12px;margin-top:24px">— The Hive Team</p>
        </div>
      `,
    });
  }
}