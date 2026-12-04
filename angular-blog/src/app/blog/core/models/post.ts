export interface Post {
    id: number;
    title: string;
    excerpt: string;
    category: string;
    content: string;
    date: Date;
    author: string;
    imageUrl?: string;
    likesCount: number;
    isLiked?: boolean;
}

export interface CreatePost {
 title: string;
 excerpt?: string;
 category: string;
 content: string;
 author: string;
 imageUrl?: string;
}
export type UpdatePost = Partial<CreatePost>;