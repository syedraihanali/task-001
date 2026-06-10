import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { getCurrentUser } from "@/lib/session";
import { canUpdatePost } from "@/lib/permissions";
import { updatePost } from "@/actions/post.actions";
import { serializePost, type RawPostDoc } from "@/lib/serialize";
import PostForm from "@/components/posts/PostForm";

export default async function EditPostPage({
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
  const doc = await Post.findById(id).lean<RawPostDoc | null>();
  if (!doc) {
    notFound();
  }
  const post = serializePost(doc);

  if (!canUpdatePost(user, post)) {
    redirect("/unauthorized");
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-8">
      <Link
        href={`/posts/${post.id}`}
        className="text-sm text-gray-500 hover:text-gray-900"
      >
        ← Back to post
      </Link>
      <h1 className="mb-6 mt-4 text-2xl font-bold tracking-tight">Edit post</h1>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <PostForm
          action={updatePost}
          submitLabel="Save changes"
          initial={{ id: post.id, title: post.title, content: post.content }}
        />
      </div>
    </main>
  );
}
