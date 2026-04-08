"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function SubletCard({ sublet }) {
  const [expanded, setExpanded] = useState(false);

  const imageUrl =
    sublet.image_urls && sublet.image_urls.length > 0
      ? sublet.image_urls[0]
      : null;

  return (
    <Card className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm transition hover:shadow-md">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="block w-full text-left"
      >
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
      </button>

      <CardContent className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-hive-navy">
              {sublet.title}
            </h3>
            <p className="text-xl font-bold text-hive-navy">${sublet.price}</p>
          </div>
        </div>

        {expanded && (
          <div className="space-y-2 border-t border-slate-200 pt-3">
            {sublet.description && (
              <p className="text-sm text-hive-slate">{sublet.description}</p>
            )}

            <p className="text-xs text-hive-slate">
              {sublet.available_from || "N/A"} to {sublet.available_to || "N/A"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}