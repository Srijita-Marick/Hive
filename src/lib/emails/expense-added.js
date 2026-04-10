import { sendEmail } from "@/lib/send-email";
import { loadTemplate } from "@/lib/email";

export async function sendExpenseAddedEmails({
  payerName,
  payerId,
  expenseTitle,
  totalAmount,
  splits,
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hive-roomies.com";
  const totalStr = Number(totalAmount).toFixed(2);

  for (const split of splits) {
    const debtor = split.debtor;
    if (!debtor?.email || debtor.id === payerId) continue;

    const html = loadTemplate("expense-added", {
      payerName: payerName || "A roommate",
      debtorName: debtor.full_name || debtor.email || "there",
      expenseTitle: expenseTitle || "an expense",
      totalAmount: totalStr,
      splitAmount: Number(split.amount).toFixed(2),
      appUrl,
    });

    await sendEmail({
      to: debtor.email,
      subject: `${payerName} added an expense: ${expenseTitle}`,
      html,
    });
  }
}
