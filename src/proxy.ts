import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { ROLES } from "@/types/role";

/**
 * Next.js 16 renamed Middleware to "Proxy" (proxy.ts with a `proxy` export).
 * This performs OPTIMISTIC route guarding only — redirecting anonymous users
 * to login and non-admins away from /admin. The authoritative permission
 * checks live in the server actions (see src/lib/permissions.ts); this is a
 * UX convenience, not the security boundary.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin") && token.role !== ROLES.SUPER_ADMIN) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/posts/create", "/posts/:id/edit", "/admin/:path*"],
};
