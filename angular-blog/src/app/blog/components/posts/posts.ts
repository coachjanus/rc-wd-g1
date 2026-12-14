import { Component, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Post } from '../../core/models/post';
import { PostsHeaderComponent } from '../posts-header/posts-header';
import { PostsService } from '../../core/services/posts.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-posts',
  standalone: true,
  imports: [DatePipe, PostsHeaderComponent, RouterLink],
  templateUrl: './posts.html',
  styleUrl: './posts.scss',
})
export class PostsComponent {
  readonly postsService = inject(PostsService);
  
  // Сигнал для фільтрації (порожній рядок = усі категорії)
  selectedCategory = signal<string>('');

  postsResource = httpResource<Post[]>(
    () => {
      const category = this.selectedCategory();
      return category
        ? `/api/posts?category=${encodeURIComponent(category)}`
        : '/api/posts';
    },
    {
      // Значення за замовчуванням до першого завантаження
      defaultValue: [],
      // Перетворюємо рядок дати з JSON в об'єкт Date
      parse: (raw: unknown) => {
        const items = raw as Array<Omit<Post, 'date'> & { date: string }>;
        return items.map((item) => ({
          ...item,
          date: new Date(item.date),
        }));
      },
    }
  );

  // Локальне оновлення лайків без повторного запиту на сервер
  likePost(postId: number): void {
    this.postsResource.update((posts) =>
      posts.map((post) =>
        post.id === postId
          ? { ...post, likesCount: post.likesCount + 1 }
          : post
      )
    );
  }
}