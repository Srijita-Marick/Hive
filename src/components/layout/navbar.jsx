"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, DollarSign, CheckSquare, Calendar, Settings, LogOut, Users, User, Building, UserPlus, MessageSquare, Handshake, ListTodo } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGlobalPresence } from "@/components/providers/presence-provider";

const NAV_LINKS = [
  { href: ROUTES.HOME, label: "Home", icon: Home },
  { href: ROUTES.EXPENSES, label: "Expenses", icon: DollarSign },
  { href: ROUTES.SHOPPING, label: "Shopping List", icon: ListTodo},
  { href: ROUTES.CHORES, label: "Chores", icon: CheckSquare },
  { href: ROUTES.CALENDAR, label: "Calendar", icon: Calendar },
  { href: ROUTES.GROUP, label: "Group", icon: Users },
  { href: ROUTES.SUBLET, label: "Sublet", icon: Building },
  { href: ROUTES.SUBLETTER, label: "Subletter", icon: UserPlus },
  { href: ROUTES.CHAT, label: "Chat", icon: MessageSquare },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? "?";
  const onlineUsers = useGlobalPresence();
  const isOnline = user ? onlineUsers.has(user.id) : false;
  const onlineCount = onlineUsers.size;

  return (
    <nav className="hidden lg:flex items-center justify-between bg-hive-navy px-6 py-2.5 shadow-md">
      <div className="flex items-center gap-8">
        <Link href={ROUTES.HOME} className="group flex items-center gap-3">
          <span className="text-2xl font-serif font-bold tracking-tight text-amber-400 group-hover:text-amber-300 transition-colors">
            Hive
          </span>
          {onlineCount > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-slate-700/50 px-2.5 py-0.5 text-xs text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              {onlineCount} online
            </span>
          )}
        </Link>

        <div className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href !== ROUTES.HOME && pathname.startsWith(href + "/"));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "text-white bg-slate-700/40"
                    : "text-slate-400 hover:text-white hover:bg-slate-700/20"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-amber-400" />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="outline-none">
          <div className="relative group">
            <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-slate-600 group-hover:ring-amber-400/60 transition-all">
              <AvatarFallback className="bg-gradient-to-br from-amber-400 to-amber-500 text-hive-navy text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className={cn(
              "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-hive-navy transition-colors",
              isOnline ? "bg-green-500" : "bg-gray-400"
            )} />
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link href="/profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.SETTINGS} className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.AGREEMENT} className="flex items-center gap-2">
              <Handshake className="h-4 w-4" />
              Agreement
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={signOut} className="flex items-center gap-2 text-red-400">
            <LogOut className="h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
