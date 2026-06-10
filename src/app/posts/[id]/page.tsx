import Link from "next/link";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { getCurrentUser } from "@/lib/session";
import { canCreateComment } from "@/lib/permissions";
import {
  serializePost,
  serializeComment,
  type RawPostDoc,
  type RawCommentDoc,
} from "@/lib/serialize";
import { Avatar } from "@/components/ui/Avatar";
import PostActions from "@/components/posts/PostActions";
import CommentList from "@/components/comments/CommentList";
import CommentForm from "@/components/comments/CommentForm";

export default async function PostDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) {
    notFound();
  }

  const user = await getCurrentUser();

  await connectDB();
  const doc = await Post.findById(id)
    .populate("authorId", "name")
    .lean<RawPostDoc | null>();
  if (!doc) {
    notFound();
  }
  const post = serializePost(doc);

  const commentDocs = await Comment.find({ postId: id })
    .sort({ createdAt: 1 })
    .populate("authorId", "name")
    .lean<RawCommentDoc[]>();
  const comments = commentDocs.map(serializeComment);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
      <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
        ← Back to posts
      </Link>

      <article className="mt-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {post.title}
          </h1>
          <PostActions post={post} user={user} />
        </div>

        <div className="mt-4 flex items-center gap-2.5 border-b border-gray-100 pb-5">
          <Avatar name={post.authorName} size="md" />
          <div className="leading-tight">
            <p className="text-sm font-medium text-gray-800">
              {post.authorName}
            </p>
            <p className="text-xs text-gray-400">
              {new Date(post.createdAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        <p className="mt-5 whitespace-pre-wrap leading-7 text-gray-800">
          {post.content}
        </p>
      </article>

      <section className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">
          Comments{" "}
          <span className="font-normal text-gray-400">({comments.length})</span>
        </h2>

        <CommentList comments={comments} post={post} user={user} />

        <div className="mt-5">
          {canCreateComment(user) ? (
            <CommentForm postId={post.id} />
          ) : (
            <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-500">
              {user ? (
                "Guests can read but cannot comment."
              ) : (
                <>
                  <Link href="/login" className="text-blue-600 hover:underline">
                    Log in
                  </Link>{" "}
                  to comment.
                </>
              )}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
