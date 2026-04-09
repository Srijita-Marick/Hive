"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Home, DollarSign, CheckSquare, Calendar, Settings, Users, User, LogOut, MessageSquare, Building, UserPlus, Handshake, ListTodo} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useGlobalPresence } from "@/components/providers/presence-provider";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

const MAIN_LINKS = [
  { href: ROUTES.HOME, label: "Home", icon: Home },
  { href: ROUTES.EXPENSES, label: "Expenses", icon: DollarSign },
  { href: ROUTES.SHOPPING, label: "Shopping List", icon: ListTodo},
  { href: ROUTES.CHORES, label: "Chores", icon: CheckSquare },
  { href: ROUTES.CALENDAR, label: "Calendar", icon: Calendar },
];

const GROUP_LINKS = [
  { href: ROUTES.GROUP, label: "Group", icon: Users },
  { href: ROUTES.SUBLET, label: "Sublet", icon: Building },
  { href: ROUTES.SUBLETTER, label: "Subletter", icon: UserPlus },
  { href: ROUTES.CHAT, label: "Chat", icon: MessageSquare },
];

const ACCOUNT_LINKS = [
  { href: ROUTES.PROFILE, label: "Profile", icon: User },
  { href: ROUTES.AGREEMENT, label: "Agreement", icon: Handshake },
  { href: ROUTES.SETTINGS, label: "Settings", icon: Settings },
];

export function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef(null);
  const pathname = usePathname();
  const { signOut } = useAuth();
  const onlineUsers = useGlobalPresence();
  const onlineCount = onlineUsers.size;

  const closeMenu = () => setIsOpen(false);

  function NavLink({ href, label, icon: Icon }) {
    const isActive = pathname === href || (href !== ROUTES.HOME && pathname.startsWith(href + "/"));
    return (
      <Link
        href={href}
        onClick={closeMenu}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-xl px-4 min-h-12 text-sm font-medium transition-all duration-150",
          isActive
            ? "text-white bg-amber-400/15 border border-amber-400/20"
            : "text-slate-400 hover:text-white hover:bg-slate-700/30"
        )}
      >
        <Icon className={cn("h-5 w-5", isActive && "text-amber-400")} />
        {label}
        {isActive && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400" />
        )}
      </Link>
    );
  }

  return (
    <div className="lg:hidden" ref={headerRef}>
      <div className="bg-hive-navy pt-safe" />
      <header className="flex items-center justify-between bg-hive-navy px-5 py-3">
        <Link href={ROUTES.HOME} className="group flex items-center gap-2">
          <span className="text-xl font-serif font-bold tracking-tight text-amber-400 group-hover:text-amber-300 transition-colors">
            Hive
          </span>
          {onlineCount > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-slate-700/50 px-2 py-0.5 text-[10px] text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              {onlineCount}
            </span>
          )}
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center h-10 w-10 rounded-xl text-slate-300 hover:text-white hover:bg-slate-700/30 transition-colors"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/50 backdrop-blur-sm transition-opacity duration-200",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        style={{ top: headerRef.current?.offsetHeight ?? 52 }}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Menu panel */}
      <div
        style={{ top: headerRef.current?.offsetHeight ?? 52 }}
        className={cn(
          "fixed left-0 right-0 z-50 bg-hive-navy/95 backdrop-blur-md border-t border-slate-700/50 px-5 py-4 transition-all duration-200 ease-out max-h-[80vh] overflow-y-auto",
          isOpen
            ? "translate-y-0 opacity-100"
            : "-translate-y-2 opacity-0 pointer-events-none"
        )}
      >
        <div className="space-y-1">
          {MAIN_LINKS.map((link) => <NavLink key={link.href} {...link} />)}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-700/40 space-y-1">
          <span className="px-4 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Community</span>
          {GROUP_LINKS.map((link) => <NavLink key={link.href} {...link} />)}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-700/40 space-y-1">
          <span className="px-4 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Account</span>
          {ACCOUNT_LINKS.map((link) => <NavLink key={link.href} {...link} />)}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-700/40">
          <button
            onClick={() => { closeMenu(); signOut(); }}
            className="flex w-full items-center gap-3 rounded-xl px-4 min-h-12 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-150"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
