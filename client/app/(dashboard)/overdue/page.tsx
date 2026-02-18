"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, RotateCcw, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Transaction } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function OverduePage() {
  const [overdueTransactions, setOverdueTransactions] = useState<Transaction[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const fetchOverdue = async () => {
    try {
      const data = await api.getOverdueBooks();
      setOverdueTransactions(data);
    } catch (error) {
      console.error("Failed to fetch overdue books:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverdue();
  }, []);

  const handleReturn = async (transactionId: string) => {
    setActioningId(transactionId);
    try {
      await api.returnBook({ transactionId });
      toast.success("Book returned successfully");
      await fetchOverdue();
    } catch (error) {
      console.error("Failed to return book:", error);
      toast.error("Failed to return book");
    } finally {
      setActioningId(null);
    }
  };

  const handleRenew = async (transactionId: string) => {
    setActioningId(transactionId);
    try {
      await api.renewBook({ transactionId });
      toast.success("Book renewed successfully");
      await fetchOverdue();
    } catch (error) {
      console.error("Failed to renew book:", error);
      toast.error("Failed to renew book");
    } finally {
      setActioningId(null);
    }
  };

  const getDaysOverdue = (issuedAt: string) => {
    const issued = new Date(issuedAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - issued.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays - 14; 
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Overdue Books
          </h1>
          <p className="text-sm text-muted-foreground">
            Books that are past their due date
          </p>
        </div>
      </div>

      {overdueTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center rounded-lg border border-border bg-card">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 mb-4">
            <AlertTriangle className="h-6 w-6 text-green-500" />
          </div>
          <p className="text-lg font-medium">No overdue books</p>
          <p className="text-sm text-muted-foreground">
            All books have been returned on time
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Overdue</TableHead>
                <TableHead>Renewals</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {overdueTransactions.map((tx) => {
                const daysOverdue = getDaysOverdue(tx.issuedAt);
                return (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {tx.bookCopy?.book?.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tx.bookCopy?.book?.author}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{tx.user?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {tx.user?.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(tx.issuedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="destructive">
                        {daysOverdue > 0 ? `${daysOverdue} days` : "Due today"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {tx.renewCount}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRenew(tx.id)}
                          disabled={actioningId === tx.id}
                        >
                          {actioningId === tx.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <RefreshCw className="mr-2 h-4 w-4" />
                          )}
                          Renew
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReturn(tx.id)}
                          disabled={actioningId === tx.id}
                        >
                          {actioningId === tx.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <RotateCcw className="mr-2 h-4 w-4" />
                          )}
                          Return
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
