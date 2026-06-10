import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { canCreatePost } from "@/lib/permissions";
import { createPost } from "@/actions/post.actions";
import PostForm from "@/components/posts/PostForm";

export default async function CreatePostPage() {
  const user = await getCurrentUser();
  if (!canCreatePost(user)) {
    redirect("/unauthorized");
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-8">
      <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
        ← Back to posts
      </Link>
      <h1 className="mb-6 mt-4 text-2xl font-bold tracking-tight">New post</h1>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <PostForm action={createPost} submitLabel="Publish" />
      </div>
    </main>
  );
}
