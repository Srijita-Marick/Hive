"use client";

import { useEffect } from "react";
import { writeCache } from "@/hooks/use-offline-cache";

export function CachedPage({ cacheKey, data, children }) {
  useEffect(() => {
    if (data != null) {
      writeCache(cacheKey, data);
    }
  }, [cacheKey, data]);

  return children;
}
