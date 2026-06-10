import { redirect } from "next/navigation";

// The post list lives on the homepage now; keep /posts working as an alias.
export default function PostsRedirect() {
  redirect("/");
}
