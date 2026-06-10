"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFormStatus } from "react-dom";
import { Button } from "./Button";

type Props = {
  /** Server action invoked on confirm. */
  action: (formData: FormData) => void | Promise<void>;
  /** Hidden form fields passed to the action (e.g. the resource id). */
  hidden: Record<string, string>;
  triggerLabel?: string;
  triggerClassName: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
};

function ConfirmSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="dangerSolid" disabled={pending} autoFocus>
      {pending ? "Deleting…" : label}
    </Button>
  );
}

export function ConfirmDeleteButton({
  action,
  hidden,
  triggerLabel = "Delete",
  triggerClassName,
  title = "Delete?",
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
}: Props) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
      </button>

      {open
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setOpen(false)}
                aria-hidden
              />
              <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-xl"
              >
                <h2
                  id={titleId}
                  className="text-base font-semibold text-gray-900"
                >
                  {title}
                </h2>
                <p className="mt-2 text-sm text-gray-600">{description}</p>

                <form
                  action={action}
                  className="mt-5 flex justify-end gap-2"
                >
                  {Object.entries(hidden).map(([name, value]) => (
                    <input key={name} type="hidden" name={name} value={value} />
                  ))}
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                  <ConfirmSubmit label={confirmLabel} />
                </form>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
