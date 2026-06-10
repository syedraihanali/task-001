import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { hashPassword } from "@/lib/password";
import { ROLES } from "@/types/role";

/**
 * Seeds demo data designed to exercise every RBAC rule, in particular the
 * critical comment-ownership case (User A owns a post; User B/C comment on it).
 * All accounts share the password "password123".
 */
async function seed() {
  await connectDB();

  // Clean slate
  await Promise.all([
    User.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
  ]);

  const password = await hashPassword("password123");

  const [, , userA, userB, userC] = await User.create([
    { name: "Super Admin", email: "super@example.com", password, role: ROLES.SUPER_ADMIN },
    { name: "Moderator", email: "moderator@example.com", password, role: ROLES.MODERATOR },
    { name: "User A", email: "usera@example.com", password, role: ROLES.REGULAR_USER },
    { name: "User B", email: "userb@example.com", password, role: ROLES.REGULAR_USER },
    { name: "User C", email: "userc@example.com", password, role: ROLES.REGULAR_USER },
  ]);

  const postA = await Post.create({
    title: "User A's First Post",
    content:
      "This post is owned by User A. As the post owner, User A can delete any comment on it.",
    authorId: userA._id,
  });
  const postB = await Post.create({
    title: "User B's Post",
    content: "This post is owned by User B.",
    authorId: userB._id,
  });

  await Comment.create([
    { content: "User B commenting on User A's post.", postId: postA._id, authorId: userB._id },
    { content: "User C commenting on User A's post.", postId: postA._id, authorId: userC._id },
    { content: "User A commenting on User B's post.", postId: postB._id, authorId: userA._id },
  ]);

  console.log("✅ Seeded 5 users, 2 posts, 3 comments.");
  console.log("   Demo login: super@example.com / password123 (and moderator/usera/userb/userc).");

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});
