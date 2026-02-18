"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { BookCopy, BookCopyStatus, Book } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<BookCopy[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<BookCopy[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [copyCount, setCopyCount] = useState("1");
  const [isAdding, setIsAdding] = useState(false);

  const fetchInventory = async () => {
    try {
      const [inventoryData, booksData] = await Promise.all([
        api.getInventory(),
        api.getBooks(),
      ]);
      setInventory(inventoryData);
      setFilteredInventory(inventoryData);
      setBooks(booksData);
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  useEffect(() => {
    let result = inventory;

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (copy) =>
          copy.book?.title?.toLowerCase().includes(searchLower) ||
          copy.book?.author?.toLowerCase().includes(searchLower) ||
          copy.id.toLowerCase().includes(searchLower),
      );
    }

    if (statusFilter && statusFilter !== "all") {
      result = result.filter((copy) => copy.status === statusFilter);
    }

    setFilteredInventory(result);
  }, [search, statusFilter, inventory]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.deleteBookCopy(id);
      toast.success("Copy deleted successfully");
      await fetchInventory();
    } catch (error) {
      console.error("Failed to delete copy:", error);
      toast.error("Failed to delete copy");
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddCopies = async () => {
    if (!selectedBookId) {
      toast.error("Please select a book");
      return;
    }

    setIsAdding(true);
    try {
      const count = parseInt(copyCount) || 1;
      await api.createMultipleBookCopies(selectedBookId, count);
      toast.success(
        `${count} cop${count > 1 ? "ies" : "y"} added successfully`,
      );
      setIsDialogOpen(false);
      setSelectedBookId("");
      setCopyCount("1");
      await fetchInventory();
    } catch (error) {
      console.error("Failed to add copies:", error);
      toast.error("Failed to add copies");
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            Manage book copies in the library
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Copies
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Book Copies</DialogTitle>
              <DialogDescription>
                Add new copies of a book to the inventory
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="book">Book</Label>
                <Select
                  value={selectedBookId}
                  onValueChange={setSelectedBookId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a book" />
                  </SelectTrigger>
                  <SelectContent>
                    {books.map((book) => (
                      <SelectItem key={book.id} value={book.id}>
                        {book.title} - {book.author}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="count">Number of Copies</Label>
                <Input
                  id="count"
                  type="number"
                  min="1"
                  max="100"
                  value={copyCount}
                  onChange={(e) => setCopyCount(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddCopies} disabled={isAdding}>
                {isAdding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Copies
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by book title or copy ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-45">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value={BookCopyStatus.AVAILABLE}>Available</SelectItem>
            <SelectItem value={BookCopyStatus.ISSUED}>Issued</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredInventory.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-lg font-medium">No copies found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Copy ID</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Added</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((copy) => (
                <TableRow key={copy.id}>
                  <TableCell className="font-mono text-sm">
                    {copy.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{copy.book?.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {copy.book?.author}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        copy.status === BookCopyStatus.AVAILABLE
                          ? "outline"
                          : "secondary"
                      }
                    >
                      {copy.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(copy.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(copy.id)}
                      disabled={
                        deletingId === copy.id ||
                        copy.status === BookCopyStatus.ISSUED
                      }
                      className="text-destructive hover:text-destructive"
                    >
                      {deletingId === copy.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
