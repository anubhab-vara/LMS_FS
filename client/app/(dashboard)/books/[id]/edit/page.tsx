"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { api } from "@/lib/api";
import { Book } from "@/types";
import { updateBookFormSchema, UpdateBookFormValues } from "@/lib/validation";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { zodResolver } from "@hookform/resolvers/zod";

export default function EditBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();
  const form = useForm<UpdateBookFormValues>({
    resolver: zodResolver(updateBookFormSchema),
    defaultValues: {
      title: "",
      author: "",
      category: "",
    },
  });

  useEffect(() => {
    async function fetchBook() {
      try {
        const data = await api.getBook(id);
        setBook(data);
        form.reset({
          title: data.title,
          author: data.author,
          category: data.category,
        });
      } catch (error) {
        console.error("Failed to fetch book:", error);
        toast.error("Failed to load book");
      } finally {
        setIsLoading(false);
      }
    }
    fetchBook();
  }, [id, form]);

  const onSubmit = async (values: UpdateBookFormValues) => {
    setIsSaving(true);

    try {
      await api.updateBook(id, values);
      toast.success("Book updated successfully");
      router.push(`/books/${id}`);
    } catch (error: unknown) {
      const err = error as { message?: string | string[] };
      const message = Array.isArray(err.message)
        ? err.message[0]
        : err.message || "Failed to update book";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-8 w-48" />
        <div className="max-w-lg space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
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

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Book</h1>
        <p className="text-sm text-muted-foreground">Update book information</p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="max-w-lg space-y-4"
        >
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input disabled={isSaving} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="author"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Author</FormLabel>
                <FormControl>
                  <Input disabled={isSaving} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormItem>
            <FormLabel>ISBN</FormLabel>
            <Input value={book.isbn} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">
              ISBN cannot be changed
            </p>
          </FormItem>
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                  <Input disabled={isSaving} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSaving}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
