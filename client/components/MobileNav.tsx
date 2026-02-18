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
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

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

export function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const filteredItems = navItems.filter((item) => {
    if (!item.roles) return true;
    return user && item.roles.includes(user.role);
  });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <BookOpen className="h-6 w-6" />
          <span className="text-lg font-semibold tracking-tight">
            LibraryMS
          </span>
        </div>
        <nav className="p-4">
          <ul className="space-y-1">
            {filteredItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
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
      </SheetContent>
    </Sheet>
  );
}
