import { Card, CardContent } from "@/components/ui/card";

export default function EmptyState({ message }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-8 text-center">
        <p className="text-sm text-hive-slate">{message}</p>
      </CardContent>
    </Card>
  );
}