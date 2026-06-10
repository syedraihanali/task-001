import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import type { AuthUser } from "@/lib/permissions";

/**
 * The authenticated user for server-side permission checks, or null.
 * Always call this inside server actions/components — never trust the client.
 */
export async function getCurrentUser(): Promise<
  (AuthUser & { name?: string | null; email?: string | null }) | null
> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }
  return {
    id: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
  };
}
