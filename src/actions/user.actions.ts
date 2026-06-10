"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { hashPassword } from "@/lib/password";
import { getCurrentUser } from "@/lib/session";
import { canDeleteUser, canChangeUserRole } from "@/lib/permissions";
import { ROLES, type Role } from "@/types/role";

export type RegisterState = { error: string } | null;

/**
 * Public self-registration. Always creates a REGULAR_USER — role is never
 * selectable by the client (privilege escalation guard).
 */
export async function registerUser(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { error: "All fields are required." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const hashed = await hashPassword(password);
  await User.create({
    name,
    email,
    password: hashed,
    role: ROLES.REGULAR_USER,
  });

  redirect("/login?registered=1");
}

/**
 * Super-admin-only user deletion. Cascades per context/05: removes the user's
 * posts, all comments under those posts, the user's own comments, then the
 * user. Self-deletion is blocked by canDeleteUser. Form action — throws on
 * tampering.
 */
export async function deleteUser(formData: FormData): Promise<void> {
  const targetId = String(formData.get("userId") ?? "");
  if (!Types.ObjectId.isValid(targetId)) {
    throw new Error("Invalid user.");
  }

  const current = await getCurrentUser();
  if (!current) throw new Error("Unauthorized");
  if (!canDeleteUser(current, { id: targetId })) {
    throw new Error("Forbidden");
  }

  await connectDB();

  const posts = await Post.find({ authorId: targetId }, { _id: 1 }).lean<
    { _id: Types.ObjectId }[]
  >();
  const postIds = posts.map((post) => post._id);

  // Comments on the user's posts AND comments the user wrote elsewhere.
  await Comment.deleteMany({
    $or: [{ postId: { $in: postIds } }, { authorId: targetId }],
  });
  await Post.deleteMany({ authorId: targetId });
  await User.deleteOne({ _id: targetId });

  revalidatePath("/admin/users");
}

/**
 * Super-admin-only role change: promote a Regular User to Moderator or demote
 * a Moderator back to Regular User. Form action — throws on tampering.
 */
export async function setUserRole(formData: FormData): Promise<void> {
  const targetId = String(formData.get("userId") ?? "");
  const newRole = String(formData.get("role") ?? "") as Role;
  if (!Types.ObjectId.isValid(targetId)) {
    throw new Error("Invalid user.");
  }

  const current = await getCurrentUser();
  if (!current) throw new Error("Unauthorized");

  await connectDB();
  const target = await User.findById(targetId);
  if (!target) throw new Error("User not found.");

  if (
    !canChangeUserRole(
      current,
      { id: target._id.toString(), role: target.role },
      newRole,
    )
  ) {
    throw new Error("Forbidden");
  }

  target.role = newRole;
  await target.save();

  revalidatePath("/admin/users");
}
