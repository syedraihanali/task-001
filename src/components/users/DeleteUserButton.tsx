import { deleteUser } from "@/actions/user.actions";
import { ConfirmDeleteButton } from "@/components/ui/ConfirmDeleteButton";

export default function DeleteUserButton({ userId }: { userId: string }) {
  return (
    <ConfirmDeleteButton
      action={deleteUser}
      hidden={{ userId }}
      triggerClassName="text-sm font-medium text-red-600 hover:underline"
      title="Delete user?"
      description="This will permanently delete the user along with all their posts and comments."
      confirmLabel="Delete user"
    />
  );
}
