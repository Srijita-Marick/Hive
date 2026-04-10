"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { settleUpWithUser } from "@/app/(dashboard)/expenses/actions";
import { Input } from "@/components/ui/input";
import { settleAmountWithUser } from "@/app/(dashboard)/expenses/actions";
export function BalanceBreakdown({ youOwePeople = [], oweYouPeople = [] }) {
  const [loadingId, setLoadingId] = useState(null);
  const [amounts, setAmounts] = useState({});

async function handleSettle(personId, maxAmount) {
  const value = amounts[personId];

  if (!value || Number(value) <= 0) {
    alert("Enter a valid amount.");
    return;
  }

  if (Number(value) > maxAmount) {
    alert("You cannot settle more than the remaining balance.");
    return;
  }

  setLoadingId(personId);
  const result = await settleAmountWithUser(personId, value);
  setLoadingId(null);

  if (result?.error) {
    alert(result.error);
    return;
  }

  setAmounts((prev) => ({ ...prev, [personId]: "" }));
}
return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-hive-navy">
          Balances by person
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="mb-3 text-sm font-semibold text-hive-danger">You owe</p>

          {youOwePeople.length ? (
            <div className="space-y-3">
              {youOwePeople.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <span className="block text-sm text-hive-navy">{person.name}</span>
                    <span className="font-semibold text-hive-danger">
                      ${person.amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Enter amount"
                      value={amounts[person.id] || ""}
                      onChange={(e) =>
                        setAmounts((prev) => ({
                          ...prev,
                          [person.id]: e.target.value,
                        }))
                      }
                    />
                    <Button
                      size="sm"
                      onClick={() => handleSettle(person.id, person.amount)}
                      disabled={loadingId === person.id}
                      className="bg-hive-honey text-white hover:bg-hive-amber"
                    >
                      {loadingId === person.id ? "Settling..." : "Settle"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-hive-slate">You do not owe anyone.</p>
          )}
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-hive-success">You are owed</p>

          {oweYouPeople.length ? (
            <div className="space-y-3">
              {oweYouPeople.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <span className="text-sm text-hive-navy">{person.name}</span>
                  <span className="font-semibold text-hive-success">
                    ${person.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-hive-slate">Nobody owes you right now.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}