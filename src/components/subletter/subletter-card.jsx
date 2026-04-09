import { Card, CardContent } from "@/components/ui/card";
import SubletterActions from "./subletter-actions";

export default function SubletterCard({ subletter }) {
  const initial = subletter.full_name?.charAt(0)?.toUpperCase() || "S";

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="space-y-5 p-5">
        <div>
          <h2 className="text-2xl font-semibold text-hive-navy">
            Subletter
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-hive-navy">
            {initial}
          </div>

          <div>
            <p className="font-medium text-hive-navy">{subletter.full_name}</p>
            <p className="text-sm text-hive-slate">
              {subletter.email || "No email provided"}
            </p>
          </div>
        </div>

        <SubletterActions subletterId={subletter.id} />
      </CardContent>
    </Card>
  );
}