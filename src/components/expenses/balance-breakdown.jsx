import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function BalanceBreakdown({ youOwePeople = [], oweYouPeople = [] }) {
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
                  <span className="text-sm text-hive-navy">{person.name}</span>
                  <span className="font-semibold text-hive-danger">
                    ${person.amount.toFixed(2)}
                  </span>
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