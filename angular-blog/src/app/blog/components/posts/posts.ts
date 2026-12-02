import { Component, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Post } from '../../core/models/post';
// import { CategoryStat } from '../../core/models/category-stat';
import { PostsService } from '../../core/services/posts.service';
// import { inject } from '@angular/core';
import { PostsHeader } from '../posts-header/posts-header';

@Component({
  selector: 'app-posts',
  imports: [DatePipe, PostsHeader],
  templateUrl: './posts.html',
  styleUrl: './posts.css',
})
export class Posts {
readonly postsService = inject(PostsService);
  // Додано реактивну фільтрацію за категорією:
  // Сигнал для фільтрації (порожній рядsignalok = усі категорії)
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
      //  defaultValue: []: дозволяє уникнути перевірки на undefined перед циклом @for.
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

