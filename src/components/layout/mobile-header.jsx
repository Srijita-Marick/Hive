"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Home, DollarSign, CheckSquare, Calendar, Settings, Users, User, LogOut, MessageSquare, Building, UserPlus, ListTodo, Handshake } from "lucide-react";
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
  { href: ROUTES.SETTINGS, label: "Settings", icon: Settings },
  { href: ROUTES.AGREEMENT, label: "Agreement", icon: Handshake },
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
            ? "text-[#855300] bg-[#f59e0b]/10 ring-1 ring-[#f59e0b]/30"
            : "text-[#534434] hover:text-[#855300] hover:bg-[#f59e0b]/5"
        )}
      >
        <Icon className={cn("h-5 w-5", isActive && "text-[#f59e0b]")} strokeWidth={1.7} />
        {label}
        {isActive && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
        )}
      </Link>
    );
  }

  return (
    <div className="lg:hidden">
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between bg-[#fbf9f2]/80 backdrop-blur-xl px-5 py-3 pt-[calc(env(safe-area-inset-top)+12px)] shadow-[0_1px_0_rgba(216,195,173,0.4)]"
      >
        <Link href={ROUTES.HOME} className="flex items-center gap-2">
          <span className="font-serif text-xl font-bold tracking-tight text-[#1d1c13]">
            Hive
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
          {onlineCount > 0 && (
            <span className="ml-1 flex items-center gap-1 rounded-full bg-[#f59e0b]/10 px-2 py-0.5 text-[10px] font-medium text-[#855300]">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              {onlineCount}
            </span>
          )}
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center h-10 w-10 rounded-xl text-[#534434] hover:text-[#855300] hover:bg-[#f59e0b]/10 transition-colors"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-5 w-5" strokeWidth={2} /> : <Menu className="h-5 w-5" strokeWidth={2} />}
        </button>
      </header>

      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-[#1b1c18]/30 backdrop-blur-sm transition-opacity duration-200",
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
          "fixed left-0 right-0 z-50 bg-[#fbf9f2]/95 backdrop-blur-md border-t border-[#d8c3ad]/40 px-5 py-4 transition-all duration-200 ease-out max-h-[80vh] overflow-y-auto",
          isOpen
            ? "translate-y-0 opacity-100"
            : "-translate-y-2 opacity-0 pointer-events-none"
        )}
      >
        <div className="space-y-1">
          {MAIN_LINKS.map((link) => <NavLink key={link.href} {...link} />)}
        </div>

        <div className="mt-4 pt-4 border-t border-dashed border-[#d8c3ad]/60 space-y-1">
          <span className="block px-4 pb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#867461]">
            § community
          </span>
          {GROUP_LINKS.map((link) => <NavLink key={link.href} {...link} />)}
        </div>

        <div className="mt-4 pt-4 border-t border-dashed border-[#d8c3ad]/60 space-y-1">
          <span className="block px-4 pb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#867461]">
            § account
          </span>
          {ACCOUNT_LINKS.map((link) => <NavLink key={link.href} {...link} />)}
        </div>

        <div className="mt-4 pt-4 border-t border-dashed border-[#d8c3ad]/60">
          <button
            onClick={() => { closeMenu(); signOut(); }}
            className="flex w-full items-center gap-3 rounded-xl px-4 min-h-12 text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-150"
          >
            <LogOut className="h-5 w-5" strokeWidth={1.7} />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
