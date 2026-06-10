"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { getCurrentUser } from "@/lib/session";
import { canCreatePost, canUpdatePost, canDeletePost } from "@/lib/permissions";

export type PostFormState = { error: string } | null;

function readPostFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  return { title, content };
}

export async function createPost(
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in." };
  if (!canCreatePost(user)) {
    return { error: "You are not allowed to create posts." };
  }

  const { title, content } = readPostFields(formData);
  if (!title || !content) {
    return { error: "Title and content are required." };
  }

  await connectDB();
  await Post.create({ title, content, authorId: user.id });

  revalidatePath("/");
  redirect("/");
}

export async function updatePost(
  _prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const id = String(formData.get("id") ?? "");
  if (!Types.ObjectId.isValid(id)) {
    return { error: "Invalid post." };
  }

  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in." };

  const { title, content } = readPostFields(formData);
  if (!title || !content) {
    return { error: "Title and content are required." };
  }

  await connectDB();
  const post = await Post.findById(id);
  if (!post) return { error: "Post not found." };

  if (!canUpdatePost(user, { authorId: post.authorId.toString() })) {
    return { error: "You are not allowed to edit this post." };
  }

  post.title = title;
  post.content = content;
  await post.save();

  revalidatePath("/");
  revalidatePath(`/posts/${id}`);
  redirect(`/posts/${id}`);
}

/** Form action (called directly with FormData). Throws on tampering. */
export async function deletePost(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid post.");
  }

  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  await connectDB();
  const post = await Post.findById(id);
  if (!post) {
    // Already gone — just refresh the list.
    revalidatePath("/");
    redirect("/");
  }

  if (!canDeletePost(user, { authorId: post.authorId.toString() })) {
    throw new Error("Forbidden");
  }

  // Cascade: remove the post and its comments.
  await Comment.deleteMany({ postId: post._id });
  await post.deleteOne();

  revalidatePath("/");
  redirect("/");
}
