export interface Post {
  id: number;
  title: string;
  slug?: string;
  excerpt: string;
  category: string;
  content: string;
  date: Date;
  author: string;
  imageUrl?: string;
  likesCount: number;
  isLiked?: boolean; // <-- Додайте цей рядок
}

export interface CreatePost {
  title: string;
  slug?: string;
  excerpt?: string;
  category: string;
  content: string;
  author: string;
  imageUrl?: string;
}

export type UpdatePost = Partial<CreatePost>;