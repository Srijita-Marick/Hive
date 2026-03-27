import { Card, CardContent } from "@/components/ui/card";

export default function ProfileStats({ totalSpent, expensesCount }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardContent className="p-6">
          <p className="text-sm text-hive-slate">Total spent</p>
          <p className="text-2xl font-bold text-hive-navy">
            ${totalSpent.toFixed(2)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <p className="text-sm text-hive-slate">Expenses added</p>
          <p className="text-2xl font-bold text-hive-navy">
            {expensesCount}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}