import { Card, CardContent } from "@/components/ui/card";

export default function PrimaryTenantCard({ fullName, email }) {
  const initial = fullName?.charAt(0)?.toUpperCase() || "P";

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-hive-navy">
          Primary Tenant
        </h2>
        <p className="text-sm text-hive-slate">
          The main tenant managing this handoff.
        </p>
      </div>

      <Card className="inline-block rounded-3xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-5 pr-8">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-base font-semibold text-hive-navy">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="text-base font-semibold text-hive-navy">
                {fullName}
              </p>
              <p className="text-sm text-hive-slate">{email}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}