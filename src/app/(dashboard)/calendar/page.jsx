import { PageWrapper } from "@/components/layout/page-wrapper";
import { Calendar } from "lucide-react";

export default function CalendarPage() {
  return (
    <PageWrapper title="Calendar">
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <Calendar className="h-12 w-12 text-hive-slate" />
        <p className="text-hive-slate">Shared calendar coming soon.</p>
      </div>
    </PageWrapper>
  );
}
