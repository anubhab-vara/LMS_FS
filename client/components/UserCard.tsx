import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Role } from "@/types";
import { cn } from "@/lib/utils";

interface UserCardProps {
  name: string;
  email: string;
  role: Role;
  className?: string;
  onClick?: () => void;
}

const roleVariantMap: Record<Role, "default" | "secondary" | "outline"> = {
  [Role.ADMIN]: "default",
  [Role.LIBRARIAN]: "secondary",
  [Role.STUDENT]: "outline",
};

export function UserCard({
  name,
  email,
  role,
  className,
  onClick,
}: UserCardProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/50",
        onClick && "cursor-pointer",
        className,
      )}
      onClick={onClick}
    >
      <Avatar className="h-10 w-10">
        <AvatarFallback className="bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{name}</p>
        <p className="text-sm text-muted-foreground truncate">{email}</p>
      </div>
      <Badge variant={roleVariantMap[role]}>{role}</Badge>
    </div>
  );
}
