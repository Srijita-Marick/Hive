"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, DollarSign, CheckSquare, Calendar, Settings, LogOut, Users } from "lucide-react";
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

const NAV_LINKS = [
  { href: ROUTES.HOME, label: "Home", icon: Home },
  { href: ROUTES.EXPENSES, label: "Expenses", icon: DollarSign },
  { href: ROUTES.CHORES, label: "Chores", icon: CheckSquare },
  { href: ROUTES.CALENDAR, label: "Calendar", icon: Calendar },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? "?";

  return (
    <nav className="hidden lg:flex items-center justify-between bg-hive-navy px-6 py-3">
      <div className="flex items-center gap-8">
        <Link href={ROUTES.HOME} className="text-xl font-serif font-bold text-hive-honey">
          Hive
        </Link>
        <div className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-hive-charcoal text-hive-honey"
                    : "text-gray-300 hover:bg-hive-charcoal hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="outline-none">
          <Avatar className="h-8 w-8 cursor-pointer">
            <AvatarFallback className="bg-hive-honey text-hive-navy text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link href={ROUTES.SETTINGS} className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.GROUP} className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Group
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={signOut} className="flex items-center gap-2 text-hive-danger">
            <LogOut className="h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
