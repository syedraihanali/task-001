import { ROLES, type Role } from "@/types/role";

/**
 * Centralized RBAC logic. Every role/ownership decision in the app routes
 * through this file — see context/06_RBAC_RULES.md for the source matrix.
 *
 * This module intentionally has NO dependency on Mongoose or NextAuth so it is
 * cheap to import from both server actions (enforcement) and client components
 * (hiding buttons). It operates on plain, serializable shapes only.
 *
 * UI hiding is cosmetic; the authoritative check always runs server-side
 * inside the server action before the database is touched.
 */

/** The minimal identity needed for a permission decision. */
export interface AuthUser {
  id: string;
  role: Role;
}

/** Anything that has an owner, e.g. a post or a comment. */
export interface Owned {
  authorId: string;
}

type MaybeUser = AuthUser | null | undefined;

/** Compare two ids defensively (handles ObjectId / string mismatches). */
function sameId(a: string, b: string): boolean {
  return String(a) === String(b);
}

function isOwner(user: AuthUser, resource: Owned): boolean {
  return sameId(user.id, resource.authorId);
}

/** Roles allowed to author content (posts and comments). */
function canAuthor(user: MaybeUser): user is AuthUser {
  if (!user) return false;
  return (
    user.role === ROLES.SUPER_ADMIN ||
    user.role === ROLES.MODERATOR ||
    user.role === ROLES.REGULAR_USER
  );
}

// --- Viewing -------------------------------------------------------------

/** Everyone — including guests and unauthenticated visitors — may read. */
export function canViewContent(_user?: MaybeUser): boolean {
  return true;
}

// --- Posts ---------------------------------------------------------------

/** Super Admin, Moderator, Regular User may create posts. Guests may not. */
export function canCreatePost(user: MaybeUser): boolean {
  return canAuthor(user);
}

/**
 * Super Admin may edit any post; everyone else may edit only their own.
 * Note: Moderators may delete others' posts but NOT edit them (matrix rule).
 */
export function canUpdatePost(user: MaybeUser, post: Owned): boolean {
  if (!user) return false;
  if (user.role === ROLES.GUEST) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  return isOwner(user, post);
}

/**
 * Super Admin and Moderator may delete any post; a Regular User may delete
 * only their own. Guests may not.
 */
export function canDeletePost(user: MaybeUser, post: Owned): boolean {
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.MODERATOR) {
    return true;
  }
  if (user.role === ROLES.REGULAR_USER) return isOwner(user, post);
  return false;
}

// --- Comments ------------------------------------------------------------

/** Same authoring rule as posts. */
export function canCreateComment(user: MaybeUser): boolean {
  return canAuthor(user);
}

/**
 * The critical ownership rule:
 *  - Super Admin / Moderator may delete any comment.
 *  - The comment's author may delete their own comment.
 *  - The owner of the POST may delete any comment on that post.
 *  - An unrelated regular user and guests may not.
 */
export function canDeleteComment(
  user: MaybeUser,
  comment: Owned,
  post: Owned,
): boolean {
  if (!user) return false;
  if (user.role === ROLES.GUEST) return false;
  if (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.MODERATOR) {
    return true;
  }
  if (user.role === ROLES.REGULAR_USER) {
    return isOwner(user, comment) || isOwner(user, post);
  }
  return false;
}

// --- Users (admin) -------------------------------------------------------

/** Only Super Admin may access user management. */
export function canManageUsers(user: MaybeUser): boolean {
  return !!user && user.role === ROLES.SUPER_ADMIN;
}

/**
 * Only Super Admin may delete users, and never themselves (prevents locking
 * out the only admin and accidental self-deletion).
 */
export function canDeleteUser(user: MaybeUser, target: { id: string }): boolean {
  if (!canManageUsers(user)) return false;
  return !sameId(user!.id, target.id);
}

/** Roles a Super Admin may toggle a user between via the admin UI. */
const TOGGLEABLE_ROLES: Role[] = [ROLES.REGULAR_USER, ROLES.MODERATOR];

/**
 * Super Admin may promote a Regular User to Moderator or demote a Moderator
 * back to Regular User. They cannot change their own role, and cannot alter
 * other Super Admins or Guests through this control.
 */
export function canChangeUserRole(
  user: MaybeUser,
  target: { id: string; role: Role },
  newRole: Role,
): boolean {
  if (!canManageUsers(user)) return false;
  if (sameId(user!.id, target.id)) return false;
  if (!TOGGLEABLE_ROLES.includes(target.role)) return false;
  return TOGGLEABLE_ROLES.includes(newRole);
}
