"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AgreementAutoRefresh({ intervalMs = 10000 }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      router.refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}