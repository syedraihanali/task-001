import { cn } from "@/lib/utils";
import { ROLES, type Role } from "@/types/role";

const styles: Record<Role, string> = {
  [ROLES.SUPER_ADMIN]: "bg-purple-100 text-purple-800",
  [ROLES.MODERATOR]: "bg-blue-100 text-blue-800",
  [ROLES.REGULAR_USER]: "bg-green-100 text-green-800",
  [ROLES.GUEST]: "bg-gray-100 text-gray-600",
};

const labels: Record<Role, string> = {
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.MODERATOR]: "Moderator",
  [ROLES.REGULAR_USER]: "User",
  [ROLES.GUEST]: "Guest",
};

export function RoleBadge({
  role,
  className,
}: {
  role: Role;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        styles[role],
        className,
      )}
    >
      {labels[role]}
    </span>
  );
}
