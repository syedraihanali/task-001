"use client";

import { useActionState } from "react";
import { registerUser } from "@/actions/user.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerUser, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state?.error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      <label className="flex flex-col gap-1 text-sm font-medium">
        Name
        <Input name="name" type="text" required autoComplete="name" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Email
        <Input name="email" type="email" required autoComplete="email" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Password
        <Input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
        />
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
