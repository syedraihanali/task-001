"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { getCurrentUser } from "@/lib/session";
import { canCreateComment, canDeleteComment } from "@/lib/permissions";

export type CommentFormState = { error: string } | { ok: true } | null;

export async function createComment(
  _prevState: CommentFormState,
  formData: FormData,
): Promise<CommentFormState> {
  const postId = String(formData.get("postId") ?? "");
  if (!Types.ObjectId.isValid(postId)) {
    return { error: "Invalid post." };
  }

  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in." };
  if (!canCreateComment(user)) {
    return { error: "You are not allowed to comment." };
  }

  const content = String(formData.get("content") ?? "").trim();
  if (!content) {
    return { error: "Comment cannot be empty." };
  }

  await connectDB();
  const post = await Post.findById(postId);
  if (!post) return { error: "Post not found." };

  await Comment.create({ content, postId: post._id, authorId: user.id });

  revalidatePath(`/posts/${postId}`);
  return { ok: true };
}

/** Form action (called directly with FormData). Throws on tampering. */
export async function deleteComment(formData: FormData): Promise<void> {
  const commentId = String(formData.get("commentId") ?? "");
  if (!Types.ObjectId.isValid(commentId)) {
    throw new Error("Invalid comment.");
  }

  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  await connectDB();
  const comment = await Comment.findById(commentId);
  if (!comment) return; // already gone

  const post = await Post.findById(comment.postId);
  if (!post) throw new Error("Post not found.");

  // The critical rule: comment author OR post owner (plus admins/mods) may delete.
  const allowed = canDeleteComment(
    user,
    { authorId: comment.authorId.toString() },
    { authorId: post.authorId.toString() },
  );
  if (!allowed) throw new Error("Forbidden");

  const postId = comment.postId.toString();
  await comment.deleteOne();

  revalidatePath(`/posts/${postId}`);
}
