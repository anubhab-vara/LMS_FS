"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  Users,
  BookCopy,
  ArrowRightLeft,
  AlertTriangle,
} from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  Role,
  Book,
  User,
  Transaction,
  BookCopy as BookCopyType,
  BookCopyStatus,
} from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  totalCopies: number;
  availableCopies: number;
  activeTransactions: number;
  overdueCount: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [myActiveBooks, setMyActiveBooks] = useState<Transaction[]>([]);

  useEffect(() => {
    async function fetchStats() {
      try {
        if (user?.role === Role.STUDENT) {
          const active = await api.getActiveIssues(user.id);
          setMyActiveBooks(active);
          setStats({
            totalBooks: 0,
            totalUsers: 0,
            totalCopies: 0,
            availableCopies: 0,
            activeTransactions: active.length,
            overdueCount: 0,
          });
        } else {
          const [books, users, inventory, overdue] = await Promise.all([
            api.getBooks(),
            user?.role === Role.ADMIN ? api.getUsers() : Promise.resolve([]),
            api.getInventory(),
            api.getOverdueBooks(),
          ]);

          setStats({
            totalBooks: books.length,
            totalUsers: users.length,
            totalCopies: inventory.length,
            availableCopies: inventory.filter(
              (c) => c.status === BookCopyStatus.AVAILABLE,
            ).length,
            activeTransactions: inventory.filter(
              (c) => c.status === BookCopyStatus.ISSUED,
            ).length,
            overdueCount: overdue.length,
          });
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (user) {
      fetchStats();
    }
  }, [user]);

  const isAdmin = user?.role === Role.ADMIN;
  const isLibrarian = user?.role === Role.LIBRARIAN;
  const isStudent = user?.role === Role.STUDENT;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {user?.name}
        </h1>
        <p className="text-muted-foreground">
          {isStudent
            ? "View your borrowed books and manage returns."
            : "Here's an overview of your library system."}
        </p>
      </div>

      {isStudent ? (
        <div className="grid gap-4 md:grid-cols-2">
          <StatCard
            title="Currently Borrowed"
            value={stats?.activeTransactions ?? 0}
            description="Books you have checked out"
            icon={<BookOpen className="h-5 w-5" />}
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Books"
            value={stats?.totalBooks ?? 0}
            description="Unique titles in library"
            icon={<BookOpen className="h-5 w-5" />}
          />
          {isAdmin && (
            <StatCard
              title="Total Users"
              value={stats?.totalUsers ?? 0}
              description="Registered users"
              icon={<Users className="h-5 w-5" />}
            />
          )}
          <StatCard
            title="Book Copies"
            value={`${stats?.availableCopies ?? 0}/${stats?.totalCopies ?? 0}`}
            description="Available / Total"
            icon={<BookCopy className="h-5 w-5" />}
          />
          <StatCard
            title="Active Issues"
            value={stats?.activeTransactions ?? 0}
            description="Books currently issued"
            icon={<ArrowRightLeft className="h-5 w-5" />}
          />
          <StatCard
            title="Overdue"
            value={stats?.overdueCount ?? 0}
            description="Books past due date"
            icon={<AlertTriangle className="h-5 w-5" />}
            className={
              stats?.overdueCount ? "border-destructive/50" : undefined
            }
          />
        </div>
      )}

      {isStudent && myActiveBooks.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Your Borrowed Books</h2>
          <div className="rounded-lg border border-border">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                    Book
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                    Issued
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                    Renewals
                  </th>
                </tr>
              </thead>
              <tbody>
                {myActiveBooks.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">
                          {tx.bookCopy?.book?.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tx.bookCopy?.book?.author}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(tx.issuedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {tx.renewCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
