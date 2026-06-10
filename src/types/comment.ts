/** Plain, serializable comment shape passed between server and client components. */
export interface CommentDTO {
  id: string;
  content: string;
  postId: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}
