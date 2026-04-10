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
    <nav className="fixed top-0 z-40 hidden w-full bg-[#fbf9f2]/80 backdrop-blur-xl shadow-[0_1px_0_rgba(216,195,173,0.4)] lg:block">
      <div className="flex items-center justify-between px-8 py-3">
        <div className="flex items-center gap-8">
          <Link href={ROUTES.HOME} className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold tracking-tight text-[#1d1c13]">
              Hive
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
            {onlineCount > 0 && (
              <span className="ml-2 flex items-center gap-1.5 rounded-full bg-[#f59e0b]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#855300]">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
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
                      ? "text-[#855300]"
                      : "text-[#534434] hover:text-[#855300]"
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                  {label}
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-[#f59e0b]" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="outline-none">
            <div className="relative group">
              <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-[#d8c3ad] transition-all group-hover:ring-[#f59e0b]">
                <AvatarFallback className="bg-[#f59e0b] text-[#613b00] text-xs font-bold font-serif">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className={cn(
                "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#fbf9f2] transition-colors",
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
            <DropdownMenuItem onClick={signOut} className="flex items-center gap-2 text-red-500">
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
