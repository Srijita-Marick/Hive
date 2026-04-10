"use client";

import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SettlementHistory({ settlements = [], currentUserId, memberMap }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-hive-navy">
          Settlement History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {settlements.length ? (
          <div className="space-y-3">
            {settlements.map((settlement) => {
              const payerName =
                settlement.paid_by === currentUserId
                  ? "You"
                  : memberMap.get(settlement.paid_by) || "Unknown";
              const receiverName =
                settlement.received_by === currentUserId
                  ? "you"
                  : memberMap.get(settlement.received_by) || "Unknown";

              return (
                <div
                  key={settlement.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="text-sm text-hive-navy">
                      {payerName} paid {receiverName}
                    </p>
                    <p className="text-xs text-hive-slate">
                      {format(new Date(settlement.created_at), "MMM d, yyyy")}
                    </p>
                  </div>
                  <span className="font-semibold text-hive-success">
                    ${Number(settlement.amount).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-hive-slate">No settlements recorded yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
