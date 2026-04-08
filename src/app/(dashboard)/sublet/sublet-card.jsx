import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export default function SubletCard({ sublet }) {
  const imageUrl =
    sublet.image_urls && sublet.image_urls.length > 0
      ? sublet.image_urls[0]
      : null;

  return (
    <Link href={`/sublet/${sublet.id}`} className="block">
      <Card className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm transition hover:shadow-md">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={sublet.title}
            className="h-56 w-full object-cover"
          />
        ) : (
          <div className="flex h-56 w-full items-center justify-center bg-slate-100 text-sm text-hive-slate">
            No image available
          </div>
        )}

        <CardContent className="space-y-1 p-4">
          <h3 className="text-lg font-semibold text-hive-navy">
            {sublet.title}
          </h3>
          <p className="text-xl font-bold text-hive-navy">${sublet.price}</p>
        </CardContent>
      </Card>
    </Link>
  );
}