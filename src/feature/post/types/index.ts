export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export type CreatePostInput = Omit<Post, "id">;

export type PatchPostInput = Partial<Omit<Post, "id">> & {
  id: number;
};