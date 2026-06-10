import Link from "next/link";
import { canUpdatePost, canDeletePost, type AuthUser } from "@/lib/permissions";
import { buttonClass } from "@/components/ui/Button";
import DeletePostButton from "./DeletePostButton";
import type { PostDTO } from "@/types/post";

/**
 * Renders edit/delete controls only when the current user is permitted.
 * This is UI hiding only — the server actions re-check before mutating.
 */
export default function PostActions({
  post,
  user,
}: {
  post: PostDTO;
  user: AuthUser | null;
}) {
  const canEdit = canUpdatePost(user, post);
  const canDelete = canDeletePost(user, post);

  if (!canEdit && !canDelete) return null;

  return (
    <div className="flex items-center gap-2">
      {canEdit ? (
        <Link href={`/posts/${post.id}/edit`} className={buttonClass("secondary")}>
          Edit
        </Link>
      ) : null}
      {canDelete ? <DeletePostButton postId={post.id} /> : null}
    </div>
  );
}
