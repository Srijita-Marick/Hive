"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Home, DollarSign, CheckSquare, Calendar, Settings, Users, User, LogOut, MessageSquare, Building, UserPlus } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useGlobalPresence } from "@/components/providers/presence-provider";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

const NAV_LINKS = [
  { href: ROUTES.HOME, label: "Home", icon: Home },
  { href: ROUTES.EXPENSES, label: "Expenses", icon: DollarSign },
  { href: ROUTES.CHORES, label: "Chores", icon: CheckSquare },
  { href: ROUTES.CALENDAR, label: "Calendar", icon: Calendar },
  { href: ROUTES.GROUP, label: "Group", icon: Users },
  { href: ROUTES.SUBLET, label: "Sublet", icon: Building },
  { href: ROUTES.SUBLETTER, label: "Subletter", icon: UserPlus },
  { href: ROUTES.CHAT, label: "Chat", icon: MessageSquare},
  { href: ROUTES.SETTINGS, label: "Settings", icon: Settings },
  { href: ROUTES.PROFILE, label: "Profile", icon: User },
];

export function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { signOut } = useAuth();
  const onlineUsers = useGlobalPresence();
  const onlineCount = onlineUsers.size;

  const closeMenu = () => setIsOpen(false);

  return (
    <div className="lg:hidden">
      <header className="flex items-center justify-between bg-hive-navy px-5 py-3 pt-safe">
        <Link href={ROUTES.HOME} className="group flex items-center gap-2">
          <span className="text-xl font-serif font-bold tracking-tight text-amber-400 group-hover:text-amber-300 transition-colors">
            Hive
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-blue-400 opacity-60" />
          {onlineCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              {onlineCount}
            </span>
          )}
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center h-12 w-12 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 top-[52px] z-30 bg-black/40 transition-opacity duration-200",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Menu panel */}
      <div
        className={cn(
          "fixed left-0 right-0 top-[52px] z-50 bg-hive-navy border-t border-slate-700/50 px-5 py-3 space-y-1 transition-all duration-200 ease-out",
          isOpen
            ? "translate-y-0 opacity-100"
            : "-translate-y-2 opacity-0 pointer-events-none"
        )}
      >
        {NAV_LINKS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={closeMenu}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 min-h-12 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
                isActive
                  ? "text-white bg-slate-700/40"
                  : "text-slate-400 hover:text-blue-300 hover:bg-slate-700/20"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400" />
              )}
            </Link>
          );
        })}

        <div className="border-t border-slate-700/50 pt-2 mt-2">
          <button
            onClick={() => {
              closeMenu();
              signOut();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-4 min-h-12 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-slate-700/20 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
