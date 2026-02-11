import { Card, CardContent } from "@/components/ui/card";

export function BalanceSummary({ youOwe, youAreOwed }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <span className="text-sm text-hive-slate">You owe</span>
          <span className="text-lg font-semibold text-hive-danger">
            ${youOwe.toFixed(2)}
          </span>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <span className="text-sm text-hive-slate">You are owed</span>
          <span className="text-lg font-semibold text-hive-success">
            ${youAreOwed.toFixed(2)}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
