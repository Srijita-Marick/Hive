"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export function MobileHeader() {
  return (
    <header className="flex items-center justify-between bg-hive-navy px-4 py-3 lg:hidden">
      <Link href={ROUTES.HOME} className="text-xl font-serif font-bold text-hive-honey">
        Hive
      </Link>
    </header>
  );
}
