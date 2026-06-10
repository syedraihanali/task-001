import { canDeleteComment, type AuthUser } from "@/lib/permissions";
import { Avatar } from "@/components/ui/Avatar";
import DeleteCommentButton from "./DeleteCommentButton";
import type { CommentDTO } from "@/types/comment";
import type { PostDTO } from "@/types/post";

export default function CommentList({
  comments,
  post,
  user,
}: {
  comments: CommentDTO[];
  post: PostDTO;
  user: AuthUser | null;
}) {
  if (comments.length === 0) {
    return <p className="text-sm text-gray-500">No comments yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {comments.map((comment) => (
        <li key={comment.id} className="flex gap-3">
          <Avatar name={comment.authorName} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-800">
                  {comment.authorName}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              {canDeleteComment(user, comment, post) ? (
                <DeleteCommentButton commentId={comment.id} />
              ) : null}
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
              {comment.content}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
