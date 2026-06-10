import { deletePost } from "@/actions/post.actions";
import { buttonClass } from "@/components/ui/Button";
import { ConfirmDeleteButton } from "@/components/ui/ConfirmDeleteButton";

export default function DeletePostButton({ postId }: { postId: string }) {
  return (
    <ConfirmDeleteButton
      action={deletePost}
      hidden={{ id: postId }}
      triggerClassName={buttonClass("danger")}
      title="Delete post?"
      description="This will permanently delete the post and all of its comments."
      confirmLabel="Delete post"
    />
  );
}
