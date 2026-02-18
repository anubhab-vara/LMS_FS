"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Edit, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { User, Role, Transaction } from "@/types";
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
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";

export default function UserDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [userDetail, setUserDetail] = useState<User | null>(null);
  const [activeIssues, setActiveIssues] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const { user: currentUser } = useAuth();
  const router = useRouter();

  const roleVariantMap: Record<Role, "default" | "secondary" | "outline"> = {
    [Role.ADMIN]: "default",
    [Role.LIBRARIAN]: "secondary",
    [Role.STUDENT]: "outline"
  };

  useEffect(() => {
    async function fetchUser() {
      try {
        const [userData, issues] = await Promise.all([
          api.getUser(id),
          api.getActiveIssues(id)
        ]);
        setUserDetail(userData);
        setActiveIssues(issues);
      } catch (error) {
        console.error("Failed to fetch user:", error);
        toast.error("Failed to load user details");
      } finally {
        setIsLoading(false);
      }
    }
    fetchUser();
  }, [id]);

  const handleDelete = async () => {
    if (id === currentUser?.id) {
      toast.error("You cannot delete your own account");
      return;
    }

    setIsDeleting(true);
    try {
      await api.deleteUser(id);
      toast.success("User deleted successfully");
      router.push("/users");
    } catch (error) {
      console.error("Failed to delete user:", error);
      toast.error("Failed to delete user");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-24" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!userDetail) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="text-center py-12">
          <p className="text-lg font-medium">User not found</p>
        </div>
      </div>
    );
  }

  const initials = userDetail.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/users/${id}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          {id !== currentUser?.id && (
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
                  <AlertDialogTitle>Delete User</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete {userDetail.name}? This
                    action cannot be undone.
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
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Avatar className="h-20 w-20">
          <AvatarFallback className="bg-primary/10 text-primary text-2xl">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {userDetail.name}
          </h1>
          <p className="text-muted-foreground">{userDetail.email}</p>
          <Badge variant={roleVariantMap[userDetail.role]} className="mt-2">
            {userDetail.role}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border p-6">
          <h2 className="text-lg font-medium">Account Details</h2>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-sm text-muted-foreground">Member Since</dt>
              <dd className="mt-1">
                {new Date(userDetail.createdAt).toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-border p-6">
          <h2 className="text-lg font-medium">Active Borrowings</h2>
          {activeIssues.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No active borrowings
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {activeIssues.map((tx) => (
                <li key={tx.id} className="text-sm">
                  <p className="font-medium">{tx.bookCopy?.book?.title}</p>
                  <p className="text-muted-foreground">
                    Issued: {new Date(tx.issuedAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
