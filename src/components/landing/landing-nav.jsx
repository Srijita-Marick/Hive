"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function LandingNav() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      const delta = y - lastY;

      // Always show at very top
      if (y < 40) {
        setHidden(false);
      } else if (delta > 4) {
        setHidden(true);
      } else if (delta < -4) {
        setHidden(false);
      }

      lastY = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 z-50 w-full bg-[#fbf9f2]/80 backdrop-blur-xl shadow-[0_1px_0_rgba(216,195,173,0.3)] transition-transform duration-300 ease-out",
        hidden ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-stone-900 sm:text-2xl"
        >
          Hive
          <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-[#534434] transition-colors hover:text-[#855300]">Features</a>
          <a href="#testimonial" className="text-sm font-medium text-[#534434] transition-colors hover:text-[#855300]">Stories</a>
        </div>
        <Link href="/login">
          <button className="group inline-flex items-center gap-1.5 rounded-full bg-[#f59e0b] px-4 py-2 text-sm font-semibold text-[#613b00] shadow-sm transition-all hover:bg-[#ffb95f] hover:shadow-md active:scale-95 sm:px-5 sm:py-2.5">
            Sign in
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </Link>
      </div>
    </nav>
  );
}
