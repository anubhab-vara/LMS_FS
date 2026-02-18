"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  Users,
  BookCopy,
  ArrowRightLeft,
  AlertTriangle,
  Library,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { Role } from "@/types";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  roles?: Role[];
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    title: "Books",
    href: "/books",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    title: "My Books",
    href: "/my-books",
    icon: <Library className="h-4 w-4" />,
    roles: [Role.STUDENT],
  },
  {
    title: "Transactions",
    href: "/transactions",
    icon: <ArrowRightLeft className="h-4 w-4" />,
    roles: [Role.ADMIN, Role.LIBRARIAN],
  },
  {
    title: "Overdue",
    href: "/overdue",
    icon: <AlertTriangle className="h-4 w-4" />,
    roles: [Role.ADMIN, Role.LIBRARIAN],
  },
  {
    title: "Inventory",
    href: "/inventory",
    icon: <BookCopy className="h-4 w-4" />,
    roles: [Role.ADMIN, Role.LIBRARIAN],
  },
  {
    title: "Users",
    href: "/users",
    icon: <Users className="h-4 w-4" />,
    roles: [Role.ADMIN],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const filteredItems = navItems.filter((item) => {
    if (!item.roles) return true;
    return user && item.roles.includes(user.role);
  });

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col border-r border-border bg-background">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <BookOpen className="h-6 w-6" />
        <span className="text-lg font-semibold tracking-tight">LibraryMS</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {filteredItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                  )}
                >
                  {item.icon}
                  {item.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <p className="text-xs text-muted-foreground">
          © 2026 Library Management
        </p>
      </div>
    </aside>
  );
}
