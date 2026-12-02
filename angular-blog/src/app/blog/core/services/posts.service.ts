// import { Injectable, computed, signal } from '@angular/core';

// import { httpResource } from '@angular/common/http';
// import { Post } from '../models/post';
// import { CategoryStat } from '../models/category-stat';

// type RawPost = Omit<Post, 'date'> & { date: string };

// @Injectable({
//   providedIn: 'root',
// })
// export class PostsService {

//   private readonly apiUrl = '/api/posts';

//   // Приватний сигнал фільтра + публічний readonly-сигнал для компонентів
//   private readonly _selectedCategory = signal<string>('');
//   readonly selectedCategory = this._selectedCategory.asReadonly();

//   // Основний ресурс (ініціалізується в injection context сервісу)
//   private readonly postsResource = httpResource<Post[]>(
//     () => {
//       const category = this._selectedCategory();
//       return category
//         ? `${this.apiUrl}?category=${encodeURIComponent(category)}`
//         : this.apiUrl;
//     },
//     {
//       defaultValue: [],
//       parse: (raw: unknown) =>
//         (raw as RawPost[]).map((item) => ({
//           ...item,
//           date: new Date(item.date),
//         })),
//     }
//   );

//   // Публічні сигнали стану для будь-яких компонентів
//   readonly posts = this.postsResource.value;
//   readonly isLoading = this.postsResource.isLoading;
//   readonly error = this.postsResource.error;
//   // Приклад похідного стану: загальна кількість лайків у поточній вибірці
//   readonly totalLikes = computed(() =>
//     this.posts().reduce((sum, post) => sum + post.likesCount, 0)
//   );

//   // Методи керування станом
//   setCategory(category: string): void {
//     this._selectedCategory.set(category);
//   }

//   reload(): void {
//     this.postsResource.reload();
//   }

//   // Автоматичний перерахунок категорій при зміні posts()
//   readonly categoriesStats = computed<CategoryStat[]>(() => {
//     const map = new Map<string, CategoryStat>();
//     for (const post of this.posts()) {
//       const existing = map.get(post.category);
//       if (existing) {
//         existing.count +=
//           1;
//         existing.totalLikes += post.likesCount;
//       } else {
//         map.set(post.category, {
//           name: post.category,
//           count:
//             1,
//           totalLikes: post.likesCount,
//         });
//       }
//     }
//     return Array.from(map.values());
//   });

//   likePost(postId: number): void {
//     this.postsResource.update((posts) =>
//       posts.map((post) =>
//         post.id === postId
//           ? {
//             ...post, likesCount: post.likesCount +
//               1
//           }
//           : post
//       )
//     );
//   }

// }

import { Injectable, computed, signal, Signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Post } from '../models/post';
import { CategoryStat } from '../models/category-stat';
type RawPost = Omit<Post, 'date'> & { date: string };

@Injectable({ providedIn: 'root' })
export class PostsService {
  private readonly apiUrl = '/api/posts';

  // Приватний сигнал фільтра + публічний readonly-сигнал для компонентів
  private readonly _selectedCategory = signal<string>('');
  readonly selectedCategory = this._selectedCategory.asReadonly();

  // Основний ресурс (ініціалізується в injection context сервісу)
  private readonly postsResource = httpResource<Post[]>(
    () => {
      const category = this._selectedCategory();
      return category
        ?
        `${this.apiUrl
        }?category=${encodeURIComponent(category)
        }
`
        : this.apiUrl;
    },
    {
      defaultValue: [],
      parse: (raw: unknown) =>
        (raw as RawPost[]).map((item) => ({
          ...item,
          date: new Date(item.date),
        })),
    }
  );
  // Фабричний метод для отримання одного поста за сигналом ID
  getPostResource(id: Signal<number | undefined>) {
    return httpResource<Post>(
      () => {
        const postId = id();
        // Якщо id не задано (undefined або NaN), запит не виконується
        return postId ? `${this.apiUrl}/${postId}` : undefined;
      },
      {
        parse: (raw: unknown) => this.parsePost(raw as RawPost),
      }
    );
  }
  // Публічні сигнали стану для будь-яких компонентів
  readonly posts = this.postsResource.value;
  readonly isLoading = this.postsResource.isLoading;
  readonly error = this.postsResource.error;

  // Автоматичний перерахунок категорій при зміні posts()
  readonly categoriesStats = computed<CategoryStat[]>(() => {
    const map = new Map<string, CategoryStat>();
    for (const post of this.posts()) {
      const existing = map.get(post.category);
      if (existing) {
        existing.count +=
          1;
        existing.totalLikes += post.likesCount;
      } else {
        map.set(post.category, {
          name: post.category,
          count:
            1,
          totalLikes: post.likesCount,
        });
      }
    }
    return Array.from(map.values());
  });
  // Приклад похідного стану: загальна кількість лайків у поточній вибірці
  readonly totalLikes = computed(() =>
    this.posts().reduce((sum, post) => sum + post.likesCount, 0)
  );
  // Методи керування станом
  setCategory(category: string): void {
    this._selectedCategory.set(category);
  }

  reload(): void {
    this.postsResource.reload();
  }
  likePost(postId: number): void {
    this.postsResource.update((posts) =>
      posts.map((post) =>
        post.id === postId
          ? {
            ...post, likesCount: post.likesCount +
              1
          }
          : post
      )
    );
  }

  private parsePost(raw: RawPost): Post {
    return {
      ...raw,
      date: new Date(raw.date),
    };
  }
}