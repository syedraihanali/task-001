import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/session";
import { canManageUsers } from "@/lib/permissions";
import UsersTable from "@/components/users/UsersTable";
import type { UserDTO } from "@/types/user";
import type { Role } from "@/types/role";

type RawUserDoc = {
  _id: unknown;
  name: string;
  email: string;
  role: Role;
  createdAt: Date | string;
};

export default async function AdminUsersPage() {
  const current = await getCurrentUser();
  // Defense in depth: proxy.ts also guards /admin, but never rely on it alone.
  if (!canManageUsers(current)) {
    redirect("/unauthorized");
  }

  await connectDB();
  const docs = await User.find().sort({ createdAt: 1 }).lean<RawUserDoc[]>();
  const users: UserDTO[] = docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    createdAt: new Date(doc.createdAt).toISOString(),
  }));

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
      <h1 className="text-2xl font-bold tracking-tight">User management</h1>
      <p className="mt-1 text-sm text-gray-500">
        {users.length} {users.length === 1 ? "account" : "accounts"}. Deleting a
        user also removes their posts and comments.
      </p>
      <div className="mt-6">
        <UsersTable users={users} currentUserId={current!.id} />
      </div>
    </main>
  );
}
