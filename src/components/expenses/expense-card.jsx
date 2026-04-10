"use client";

import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteExpense } from "@/app/(dashboard)/expenses/actions";
import { format } from "date-fns";

export function ExpenseCard({ expense, currentUserId }) {
  const isOwner = expense.paid_by === currentUserId;
  const paidByName =
    expense.paid_by_name ||
    expense.profiles?.full_name ||
    expense.profiles?.email ||
    "Unknown";

  async function handleDelete() {
    await deleteExpense(expense.id);
  }

  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-hive-navy">{expense.description}</span>
            <Badge variant="secondary" className="text-xs">
              {expense.category}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-hive-slate">
            Paid by {isOwner ? "you" : paidByName} &middot;{" "}
            {format(new Date(expense.created_at), "MMM d")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold text-hive-navy">
            ${Number(expense.amount).toFixed(2)}
          </span>
          {isOwner && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="h-8 w-8 text-hive-slate hover:text-hive-danger"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
