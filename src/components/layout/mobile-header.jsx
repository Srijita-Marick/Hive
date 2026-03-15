"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Home, DollarSign, CheckSquare, Calendar, Settings, Users, User, LogOut } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

const NAV_LINKS = [
  { href: ROUTES.HOME, label: "Home", icon: Home },
  { href: ROUTES.EXPENSES, label: "Expenses", icon: DollarSign },
  { href: ROUTES.CHORES, label: "Chores", icon: CheckSquare },
  { href: ROUTES.CALENDAR, label: "Calendar", icon: Calendar },
  { href: ROUTES.GROUP, label: "Group", icon: Users },
  { href: ROUTES.SETTINGS, label: "Settings", icon: Settings },
  { href: ROUTES.PROFILE, label: "Profile", icon: User },
];

export function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { signOut } = useAuth();

  const closeMenu = () => setIsOpen(false);

  return (
    <div className="lg:hidden">
      <header className="flex items-center justify-between bg-hive-navy px-5 py-3 pt-safe">
        <Link href={ROUTES.HOME} className="group flex items-center gap-2">
          <span className="text-xl font-serif font-bold tracking-tight text-amber-400 group-hover:text-amber-300 transition-colors">
            Hive
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-blue-400 opacity-60" />
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center h-11 w-11 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/30 transition-colors"
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 top-[52px] z-40 bg-black/40"
            onClick={closeMenu}
          />
          <div className="fixed left-0 right-0 top-[52px] z-50 bg-hive-navy border-t border-slate-700/50 px-5 py-3 space-y-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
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
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-slate-700/20 transition-all duration-200"
              >
                <LogOut className="h-5 w-5" />
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
