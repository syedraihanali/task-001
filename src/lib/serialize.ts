import type { PostDTO } from "@/types/post";
import type { CommentDTO } from "@/types/comment";

/**
 * Lean documents as returned by Mongoose `.lean()` queries. `authorId` is
 * `unknown` because it may be a raw ObjectId or a populated `{ _id, name }`.
 * These helpers convert DB documents into plain, serializable DTOs that are
 * safe to pass into Client Components.
 */
export interface RawPostDoc {
  _id: unknown;
  title: string;
  content: string;
  authorId: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface RawCommentDoc {
  _id: unknown;
  content: string;
  postId: unknown;
  authorId: unknown;
  createdAt: Date | string;
}

function refId(value: unknown): string {
  if (value && typeof value === "object" && "_id" in value) {
    return String((value as { _id: unknown })._id);
  }
  return String(value);
}

function refName(value: unknown): string {
  if (value && typeof value === "object" && "name" in value) {
    const name = (value as { name?: unknown }).name;
    if (typeof name === "string") return name;
  }
  return "Unknown";
}

function iso(value: Date | string): string {
  return new Date(value).toISOString();
}

export function serializePost(doc: RawPostDoc): PostDTO {
  return {
    id: String(doc._id),
    title: doc.title,
    content: doc.content,
    authorId: refId(doc.authorId),
    authorName: refName(doc.authorId),
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  };
}

export function serializeComment(doc: RawCommentDoc): CommentDTO {
  return {
    id: String(doc._id),
    content: doc.content,
    postId: refId(doc.postId),
    authorId: refId(doc.authorId),
    authorName: refName(doc.authorId),
    createdAt: iso(doc.createdAt),
  };
}
