import { RoleBadge } from "@/components/ui/RoleBadge";
import DeleteUserButton from "./DeleteUserButton";
import RoleToggleButton from "./RoleToggleButton";
import type { UserDTO } from "@/types/user";

export default function UsersTable({
  users,
  currentUserId,
}: {
  users: UserDTO[];
  currentUserId: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-gray-100 last:border-0">
              <td className="px-4 py-3 font-medium text-gray-900">
                {user.name}
              </td>
              <td className="px-4 py-3 text-gray-600">{user.email}</td>
              <td className="px-4 py-3">
                <RoleBadge role={user.role} />
              </td>
              <td className="px-4 py-3">
                {user.id === currentUserId ? (
                  <div className="text-right text-xs text-gray-400">You</div>
                ) : (
                  <div className="flex items-center justify-end gap-4">
                    <RoleToggleButton
                      userId={user.id}
                      currentRole={user.role}
                    />
                    <DeleteUserButton userId={user.id} />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
