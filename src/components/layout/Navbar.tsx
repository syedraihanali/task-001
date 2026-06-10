"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setUser, clearUser } from "@/store/slices/authSlice";
import { toggleMobileMenu, closeMobileMenu } from "@/store/slices/uiSlice";
import { canCreatePost, canManageUsers } from "@/lib/permissions";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { buttonClass } from "@/components/ui/Button";

export default function Navbar() {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const mobileOpen = useAppSelector((state) => state.ui.mobileMenuOpen);

  // Mirror the NextAuth session into the Redux store for UI rendering only.
  useEffect(() => {
    if (session?.user) {
      dispatch(
        setUser({
          id: session.user.id,
          name: session.user.name ?? "",
          email: session.user.email ?? "",
          role: session.user.role,
        }),
      );
    } else {
      dispatch(clearUser());
    }
  }, [session, dispatch]);

  const authUser = user ? { id: user.id, role: user.role } : null;

  const linkClass = "text-sm text-gray-600 hover:text-gray-900";

  const navLinks = (
    <>
      <Link
        href="/"
        onClick={() => dispatch(closeMobileMenu())}
        className={linkClass}
      >
        Posts
      </Link>
      {canCreatePost(authUser) ? (
        <Link
          href="/posts/create"
          onClick={() => dispatch(closeMobileMenu())}
          className={linkClass}
        >
          New post
        </Link>
      ) : null}
      {canManageUsers(authUser) ? (
        <Link
          href="/admin/users"
          onClick={() => dispatch(closeMobileMenu())}
          className={linkClass}
        >
          Users
        </Link>
      ) : null}
    </>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur">
      <nav className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            onClick={() => dispatch(closeMobileMenu())}
            className="flex items-center gap-2 font-semibold text-gray-900"
          >
            <span className="grid h-7 w-7 place-items-center rounded-md bg-gray-900 text-sm font-bold text-white">
              B
            </span>
            Blog
          </Link>
          <div className="hidden items-center gap-4 sm:flex">{navLinks}</div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-gray-600 sm:inline">
                {user.name}
              </span>
              <RoleBadge role={user.role} />
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link href="/login" className={buttonClass("primary", "px-3 py-1.5")}>
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={() => dispatch(toggleMobileMenu())}
            className="text-xl leading-none text-gray-700 sm:hidden"
            aria-label="Toggle menu"
          >
            ☰
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-3 sm:hidden">
          {navLinks}
        </div>
      ) : null}
    </header>
  );
}
