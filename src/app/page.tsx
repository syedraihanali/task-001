import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { getCurrentUser } from "@/lib/session";
import { canCreatePost } from "@/lib/permissions";
import { serializePost, type RawPostDoc } from "@/lib/serialize";
import PostCard from "@/components/posts/PostCard";
import { buttonClass } from "@/components/ui/Button";

export default async function HomePage() {
  const user = await getCurrentUser();

  await connectDB();
  const docs = await Post.find()
    .sort({ createdAt: -1 })
    .populate("authorId", "name")
    .lean<RawPostDoc[]>();
  const posts = docs.map(serializePost);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Posts</h1>
          <p className="mt-1 text-sm text-gray-500">
            {posts.length} {posts.length === 1 ? "post" : "posts"} from the
            community.
          </p>
        </div>
        {canCreatePost(user) ? (
          <Link href="/posts/create" className={buttonClass()}>
            New post
          </Link>
        ) : null}
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <p className="text-gray-500">No posts yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} user={user} />
          ))}
        </div>
      )}
    </main>
  );
}
