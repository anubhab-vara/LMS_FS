"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Edit, Trash2, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Book, BookCopyStatus, Role, isApiError } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingCopy, setIsAddingCopy] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const isAdmin = user?.role === Role.ADMIN;
  const isLibrarian = user?.role === Role.LIBRARIAN;
  const canManage = isAdmin || isLibrarian;

  const isStudent = user?.role === Role.STUDENT;

  useEffect(() => {
    async function fetchBook() {
      try {
        const data = await api.getBook(id);
        setBook(data);
      } catch (error) {
        console.error("Failed to fetch book:", error);
        toast.error("Failed to load book details");
      } finally {
        setIsLoading(false);
      }
    }
    fetchBook();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.deleteBook(id);
      toast.success("Book deleted successfully");
      router.push("/books");
    } catch (error) {
      console.error("Failed to delete book:", error);
      toast.error("Failed to delete book");
    } finally {
      setIsDeleting(false);
    }
  };

  const [isBorrowing, setIsBorrowing] = useState(false);

  const handleBorrow = async () => {
    if (!book || !user) return;

    const availableCopy = book.copies?.find(
      (c) => c.status === BookCopyStatus.AVAILABLE,
    );

    if (!availableCopy) {
      toast.error("No available copies to borrow");
      return;
    }

    setIsBorrowing(true);
    try {
      await api.issueBook({
        userId: user.id, 
        bookCopyId: availableCopy.id,
      });
      toast.success("Book borrowed successfully");

      const updatedBook = await api.getBook(id);
      setBook(updatedBook);
    } catch (error: unknown) {
      console.error("Failed to borrow book:", error);
      if (isApiError(error)) {
        const message = Array.isArray(error.message)
          ? error.message[0]
          : error.message;
        toast.error(message);
      } else {
        toast.error("Failed to borrow book");
      }
    } finally {
      setIsBorrowing(false);
    }
  };

  const handleAddCopy = async () => {
    setIsAddingCopy(true);
    try {
      await api.createBookCopy(id);
      const updatedBook = await api.getBook(id);
      setBook(updatedBook);
      toast.success("Copy added successfully");
    } catch (error) {
      console.error("Failed to add copy:", error);
      toast.error("Failed to add copy");
    } finally {
      setIsAddingCopy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-24" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="text-center py-12">
          <p className="text-lg font-medium">Book not found</p>
        </div>
      </div>
    );
  }

  const availableCopies =
    book.copies?.filter((c) => c.status === BookCopyStatus.AVAILABLE).length ??
    0;
  const totalCopies = book.copies?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {isStudent && availableCopies > 0 && (
          <Button onClick={handleBorrow} disabled={isBorrowing}>
            {isBorrowing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            Borrow Book
          </Button>
        )}

        {isAdmin && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/books/${id}/edit`)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={isDeleting}>
                  {isDeleting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="mr-2 h-4 w-4" />
                  )}
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Book</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete &quot;{book.title}&quot;?
                    This will also delete all copies and cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {book.title}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">{book.author}</p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Badge variant="outline" className="text-sm">
              {book.category}
            </Badge>
            <span className="text-sm text-muted-foreground">
              ISBN: {book.isbn}
            </span>
          </div>

          <div className="rounded-lg border border-border p-6">
            <h2 className="text-lg font-medium">Availability</h2>
            <div className="mt-4 flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-semibold text-green-600 dark:text-green-400">
                  {availableCopies}
                </p>
                <p className="text-sm text-muted-foreground">Available</p>
              </div>
              <div className="h-12 w-px bg-border" />
              <div className="text-center">
                <p className="text-3xl font-semibold">{totalCopies}</p>
                <p className="text-sm text-muted-foreground">Total Copies</p>
              </div>
            </div>
          </div>
        </div>

        {canManage && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border p-6">
              <h2 className="text-lg font-medium">Manage Inventory</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add or remove copies of this book
              </p>
              <Button
                className="mt-4 w-full"
                onClick={handleAddCopy}
                disabled={isAddingCopy}
              >
                {isAddingCopy ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Add Copy
              </Button>
            </div>

            {book.copies && book.copies.length > 0 && (
              <div className="rounded-lg border border-border p-6">
                <h3 className="font-medium">Copies</h3>
                <ul className="mt-4 space-y-2">
                  {book.copies.map((copy, index) => (
                    <li
                      key={copy.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-muted-foreground">
                        Copy #{index + 1}
                      </span>
                      <Badge
                        variant={
                          copy.status === BookCopyStatus.AVAILABLE
                            ? "outline"
                            : "secondary"
                        }
                      >
                        {copy.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
