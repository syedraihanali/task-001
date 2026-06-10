"use client";

import { useActionState, useEffect, useRef } from "react";
import { createComment } from "@/actions/comment.actions";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

export default function CommentForm({ postId }: { postId: string }) {
  const [state, formAction, pending] = useActionState(createComment, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && "ok" in state && state.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-2">
      {state && "error" in state ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      <input type="hidden" name="postId" value={postId} />
      <Textarea
        name="content"
        rows={3}
        required
        placeholder="Write a comment…"
      />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Posting…" : "Add comment"}
        </Button>
      </div>
    </form>
  );
}
