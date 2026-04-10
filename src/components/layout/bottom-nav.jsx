"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, DollarSign, CheckSquare, Users, MessageSquare, ListTodo } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

const NAV_ITEMS = [
  { href: ROUTES.HOME, label: "Home", icon: Home },
  { href: ROUTES.EXPENSES, label: "Expenses", icon: DollarSign },
  { href: ROUTES.SHOPPING, label: "Shopping List", icon: ListTodo},
  { href: ROUTES.CHORES, label: "Chores", icon: CheckSquare },
  { href: ROUTES.GROUP, label: "Group", icon: Users },
  { href: ROUTES.CHAT, label: "Chat", icon: MessageSquare },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#fbf9f2]/90 backdrop-blur-xl border-t border-[#d8c3ad]/50 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex items-center justify-around py-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== ROUTES.HOME && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 min-h-11 min-w-14 px-2 py-1 text-[10px] font-medium transition-all duration-150 rounded-lg",
                isActive ? "text-[#855300]" : "text-[#867461] hover:text-[#534434]"
              )}
            >
              <Icon className={cn("h-5 w-5 transition-transform", isActive && "scale-110")} strokeWidth={1.7} />
              <span className={cn("font-serif", isActive && "font-semibold")}>{label}</span>
              {isActive && (
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-[2px] w-8 rounded-full bg-[#f59e0b]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
