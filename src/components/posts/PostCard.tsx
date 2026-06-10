import Link from "next/link";
import { canDeletePost, type AuthUser } from "@/lib/permissions";
import { Avatar } from "@/components/ui/Avatar";
import DeletePostButton from "./DeletePostButton";
import type { PostDTO } from "@/types/post";

function preview(content: string, max = 200): string {
  return content.length > max ? `${content.slice(0, max).trimEnd()}…` : content;
}

export default function PostCard({
  post,
  user,
}: {
  post: PostDTO;
  user: AuthUser | null;
}) {
  return (
    <article className="group relative rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <h2 className="min-w-0">
          {/* Stretched link: covers the whole card via the ::after overlay. */}
          <Link
            href={`/posts/${post.id}`}
            className="text-lg font-semibold text-gray-900 after:absolute after:inset-0 group-hover:text-blue-600"
          >
            {post.title}
          </Link>
        </h2>
        {canDeletePost(user, post) ? (
          // Sits above the stretched link so its own click isn't hijacked.
          <div className="relative z-10">
            <DeletePostButton postId={post.id} />
          </div>
        ) : null}
      </div>

      <p className="mt-2 text-sm leading-relaxed text-gray-600">
        {preview(post.content)}
      </p>

      <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
        <Avatar name={post.authorName} size="sm" />
        <span className="text-sm font-medium text-gray-700">
          {post.authorName}
        </span>
        <span className="text-gray-300">·</span>
        <span className="text-sm text-gray-400">
          {new Date(post.createdAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>
    </article>
  );
}
