/** Plain, serializable post shape passed between server and client components. */
export interface PostDTO {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}
