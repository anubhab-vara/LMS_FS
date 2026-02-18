import { Badge } from "@/components/ui/badge";
import { Book, BookCopyStatus } from "@/types";
import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";

interface BookCardProps {
  book: Book;
  className?: string;
  onClick?: () => void;
}

export function BookCard({ book, className, onClick }: BookCardProps) {
  const availableCopies =
    book.copies?.filter((c) => c.status === BookCopyStatus.AVAILABLE).length ??
    0;
  const totalCopies = book.copies?.length ?? book._count?.copies ?? 0;

  return (
    <div
      className={cn(
        "group rounded-lg border border-border bg-card p-5 transition-all hover:border-foreground/20 hover:shadow-sm",
        onClick && "cursor-pointer",
        className,
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary/5">
          <BookOpen className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium leading-tight truncate group-hover:text-primary transition-colors">
            {book.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground truncate">
            {book.author}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <Badge variant="outline" className="text-xs">
          {book.category}
        </Badge>
        <span className="text-sm text-muted-foreground">
          <span
            className={cn(
              availableCopies > 0
                ? "text-green-600 dark:text-green-400"
                : "text-destructive",
            )}
          >
            {availableCopies}
          </span>
          /{totalCopies} available
        </span>
      </div>
    </div>
  );
}
