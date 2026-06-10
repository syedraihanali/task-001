import { describe, it, expect } from "bun:test";
import {
  canViewContent,
  canCreatePost,
  canUpdatePost,
  canDeletePost,
  canCreateComment,
  canDeleteComment,
  canManageUsers,
  canDeleteUser,
  canChangeUserRole,
  type AuthUser,
} from "./permissions";
import { ROLES } from "@/types/role";

// Actors
const superAdmin: AuthUser = { id: "super", role: ROLES.SUPER_ADMIN };
const moderator: AuthUser = { id: "mod", role: ROLES.MODERATOR };
const userA: AuthUser = { id: "a", role: ROLES.REGULAR_USER };
const userB: AuthUser = { id: "b", role: ROLES.REGULAR_USER };
const userC: AuthUser = { id: "c", role: ROLES.REGULAR_USER };
const guest: AuthUser = { id: "guest", role: ROLES.GUEST };
const anon = null;

// Resources: User A owns postA, User B owns postB.
const postA = { authorId: "a" };
const postB = { authorId: "b" };

// Comments on postA.
const commentByB = { authorId: "b" }; // B commented on A's post
const commentByC = { authorId: "c" }; // C commented on A's post

describe("canViewContent", () => {
  it("allows everyone including guests and anonymous", () => {
    for (const u of [superAdmin, moderator, userA, guest, anon]) {
      expect(canViewContent(u)).toBe(true);
    }
  });
});

describe("canCreatePost / canCreateComment", () => {
  it("allows the three authoring roles", () => {
    for (const u of [superAdmin, moderator, userA]) {
      expect(canCreatePost(u)).toBe(true);
      expect(canCreateComment(u)).toBe(true);
    }
  });
  it("denies guests and anonymous", () => {
    for (const u of [guest, anon]) {
      expect(canCreatePost(u)).toBe(false);
      expect(canCreateComment(u)).toBe(false);
    }
  });
});

describe("canUpdatePost", () => {
  it("super admin can edit any post", () => {
    expect(canUpdatePost(superAdmin, postB)).toBe(true);
  });
  it("owner can edit own post", () => {
    expect(canUpdatePost(userA, postA)).toBe(true);
  });
  it("regular user cannot edit others' posts", () => {
    expect(canUpdatePost(userA, postB)).toBe(false);
  });
  it("moderator cannot edit others' posts (delete-only per matrix)", () => {
    expect(canUpdatePost(moderator, postA)).toBe(false);
  });
  it("guest and anonymous cannot edit", () => {
    expect(canUpdatePost(guest, postA)).toBe(false);
    expect(canUpdatePost(anon, postA)).toBe(false);
  });
});

describe("canDeletePost", () => {
  it("super admin and moderator can delete any post", () => {
    expect(canDeletePost(superAdmin, postB)).toBe(true);
    expect(canDeletePost(moderator, postA)).toBe(true);
  });
  it("regular user can delete own but not others'", () => {
    expect(canDeletePost(userA, postA)).toBe(true);
    expect(canDeletePost(userA, postB)).toBe(false);
  });
  it("guest and anonymous cannot delete", () => {
    expect(canDeletePost(guest, postA)).toBe(false);
    expect(canDeletePost(anon, postA)).toBe(false);
  });
});

describe("canDeleteComment — the critical ownership rule", () => {
  // commentByB lives on postA (owned by A)
  it("post owner (A) can delete another user's (B) comment on their post", () => {
    expect(canDeleteComment(userA, commentByB, postA)).toBe(true);
  });
  it("comment author (B) can delete their own comment", () => {
    expect(canDeleteComment(userB, commentByB, postA)).toBe(true);
  });
  it("unrelated regular user (C) CANNOT delete B's comment", () => {
    expect(canDeleteComment(userC, commentByB, postA)).toBe(false);
  });
  it("moderator and super admin can delete any comment", () => {
    expect(canDeleteComment(moderator, commentByB, postA)).toBe(true);
    expect(canDeleteComment(superAdmin, commentByB, postA)).toBe(true);
  });
  it("guest and anonymous cannot delete comments", () => {
    expect(canDeleteComment(guest, commentByB, postA)).toBe(false);
    expect(canDeleteComment(anon, commentByB, postA)).toBe(false);
  });
  it("C can delete their own comment on A's post", () => {
    expect(canDeleteComment(userC, commentByC, postA)).toBe(true);
  });
  it("A (post owner) can also delete C's comment on their post", () => {
    expect(canDeleteComment(userA, commentByC, postA)).toBe(true);
  });
});

describe("canManageUsers", () => {
  it("only super admin", () => {
    expect(canManageUsers(superAdmin)).toBe(true);
    for (const u of [moderator, userA, guest, anon]) {
      expect(canManageUsers(u)).toBe(false);
    }
  });
});

describe("canDeleteUser", () => {
  it("super admin can delete another user", () => {
    expect(canDeleteUser(superAdmin, { id: "a" })).toBe(true);
  });
  it("super admin cannot delete themselves", () => {
    expect(canDeleteUser(superAdmin, { id: "super" })).toBe(false);
  });
  it("non-admins cannot delete users", () => {
    for (const u of [moderator, userA, guest, anon]) {
      expect(canDeleteUser(u, { id: "a" })).toBe(false);
    }
  });
});

describe("canChangeUserRole", () => {
  const regular = { id: "a", role: ROLES.REGULAR_USER };
  const mod = { id: "mod", role: ROLES.MODERATOR };
  const admin = { id: "super", role: ROLES.SUPER_ADMIN };
  const guestTarget = { id: "guest", role: ROLES.GUEST };

  it("super admin can promote a regular user to moderator", () => {
    expect(canChangeUserRole(superAdmin, regular, ROLES.MODERATOR)).toBe(true);
  });
  it("super admin can demote a moderator to regular user", () => {
    expect(canChangeUserRole(superAdmin, mod, ROLES.REGULAR_USER)).toBe(true);
  });
  it("super admin cannot change their own role", () => {
    expect(canChangeUserRole(superAdmin, admin, ROLES.MODERATOR)).toBe(false);
  });
  it("super admin cannot toggle another super admin or a guest", () => {
    expect(canChangeUserRole(superAdmin, admin, ROLES.REGULAR_USER)).toBe(false);
    expect(canChangeUserRole(superAdmin, guestTarget, ROLES.MODERATOR)).toBe(
      false,
    );
  });
  it("cannot assign a non-toggleable role (super admin / guest)", () => {
    expect(canChangeUserRole(superAdmin, regular, ROLES.SUPER_ADMIN)).toBe(
      false,
    );
    expect(canChangeUserRole(superAdmin, regular, ROLES.GUEST)).toBe(false);
  });
  it("non-super-admins cannot change roles", () => {
    for (const u of [moderator, userA, guest, anon]) {
      expect(canChangeUserRole(u, regular, ROLES.MODERATOR)).toBe(false);
    }
  });
});
