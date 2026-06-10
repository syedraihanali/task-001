import { setUserRole } from "@/actions/user.actions";
import { ROLES, type Role } from "@/types/role";

/**
 * Promote a Regular User to Moderator, or demote a Moderator back. Only shown
 * for those two roles; Super Admins and Guests have no toggle. The server
 * action re-checks the permission.
 */
export default function RoleToggleButton({
  userId,
  currentRole,
}: {
  userId: string;
  currentRole: Role;
}) {
  if (currentRole !== ROLES.REGULAR_USER && currentRole !== ROLES.MODERATOR) {
    return null;
  }

  const promote = currentRole === ROLES.REGULAR_USER;
  const targetRole = promote ? ROLES.MODERATOR : ROLES.REGULAR_USER;
  const label = promote ? "Make moderator" : "Remove moderator";

  return (
    <form action={setUserRole}>
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="role" value={targetRole} />
      <button
        type="submit"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        {label}
      </button>
    </form>
  );
}
