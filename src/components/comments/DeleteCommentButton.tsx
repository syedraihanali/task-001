import { deleteComment } from "@/actions/comment.actions";
import { ConfirmDeleteButton } from "@/components/ui/ConfirmDeleteButton";

export default function DeleteCommentButton({
  commentId,
}: {
  commentId: string;
}) {
  return (
    <ConfirmDeleteButton
      action={deleteComment}
      hidden={{ commentId }}
      triggerClassName="shrink-0 text-xs font-medium text-red-600 hover:underline"
      title="Delete comment?"
      description="This comment will be permanently removed."
      confirmLabel="Delete comment"
    />
  );
}
