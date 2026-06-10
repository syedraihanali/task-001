import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold">Access denied</h1>
      <p className="text-sm text-gray-500">
        You don&apos;t have permission to view this page.
      </p>
      <Link href="/" className={buttonClass("primary", "mt-2")}>
        Back to posts
      </Link>
    </main>
  );
}
