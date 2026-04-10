import { Card, CardContent } from "@/components/ui/card";
import SubletterActions from "./subletter-actions";

export default function SubletterCard({ subletter }) {
  const initial = subletter.full_name?.charAt(0)?.toUpperCase() || "S";

  return (
    <Card className="inline-block rounded-3xl border border-slate-200 bg-white shadow-sm">
      <CardContent className="space-y-4 p-5 pr-8">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-base font-semibold text-hive-navy">
              {initial}
            </div>

            <div>
              <p className="text-base font-semibold text-hive-navy">
                {subletter.full_name}
              </p>
              <p className="text-sm text-hive-slate">
                {subletter.email || "No email provided"}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Subletter
          </span>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <SubletterActions subletterId={subletter.id} compact />
        </div>
      </CardContent>
    </Card>
  );
}