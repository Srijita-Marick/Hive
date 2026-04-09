import { Card, CardContent } from "@/components/ui/card";

export default function PrimaryTenantCard({ fullName, email }) {
  const initial = fullName?.charAt(0)?.toUpperCase() || "P";

  return (
    <div className="space-y-3">
      <h2 className="text-3xl font-serif font-bold text-hive-navy">
        Primary Tenant
      </h2>

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-hive-navy">
            {initial}
          </div>

          <div>
            <p className="font-medium text-hive-navy">{fullName}</p>
            <p className="text-sm text-hive-slate">{email}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}