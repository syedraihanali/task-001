"use client";

import { useActionState } from "react";
import type { PostFormState } from "@/actions/post.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

type Props = {
  action: (state: PostFormState, formData: FormData) => Promise<PostFormState>;
  initial?: { id: string; title: string; content: string };
  submitLabel: string;
};

export default function PostForm({ action, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state?.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}

      <label className="flex flex-col gap-1 text-sm font-medium">
        Title
        <Input
          name="title"
          type="text"
          required
          defaultValue={initial?.title}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Content
        <Textarea
          name="content"
          rows={8}
          required
          defaultValue={initial?.content}
        />
      </label>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
