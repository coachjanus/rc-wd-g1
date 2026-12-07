import { Injectable, computed, signal, inject, Signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Post, CreatePost, UpdatePost } from '../models/post';
import { CategoryStat } from '../models/category-stat';
import { firstValueFrom } from 'rxjs';

type RawPost = Omit<Post, 'date'> & { date: string };


interface LikeOverride {
  likesCount: number;
  isLiked: boolean;
}

@Injectable({ providedIn: 'root' })
export class PostsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/posts';
  private readonly storageKey = 'user_liked_posts';

  private readonly _selectedCategory = signal<string>('');
  readonly selectedCategory = this._selectedCategory.asReadonly();

  // Сигнал стану збереження (для блокування кнопок у формах)
  private readonly _isSaving = signal(false);
  readonly isSaving = this._isSaving.asReadonly();

  private readonly likeOverrides = signal<Record<number, LikeOverride>>({});
  private readonly postOverrides = signal<Record<number, Post>>({});
  private readonly storedLikedIds = signal<Set<number>>(this.loadLikedIdsFromStorage());
  private readonly pendingLikeIds = signal<Set<number>>(new Set());

  private readonly postsResource = httpResource<Post[]>(
    () => {
      const category = this._selectedCategory();
      return category
        ? `${this.apiUrl}?category=${encodeURIComponent(category)}`
        : this.apiUrl;
    },
    {
      defaultValue: [],
      parse: (raw: unknown) => (raw as RawPost[]).map((item) => this.parsePost(item)),
    }
  );

  readonly posts = computed(() =>
    this.postsResource.value().map((post) => this.applyOverrides(post))
  );

  readonly isLoading = this.postsResource.isLoading;
  readonly error = this.postsResource.error;

  readonly totalLikes = computed(() =>
    this.posts().reduce((sum, post) => sum + post.likesCount, 0)
  );

  // Повертає масив об'єктів [{ category: 'Angular', count: 3 }, ...]
// readonly categoriesStats = computed(() => {
//   const counts = new Map<string, number>();

//   for (const post of this.posts()) {
//     counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
//   }

//   return Array.from(counts, ([category, count]) => ({ category, count }));
// });


readonly categoriesStats = computed<CategoryStat[]>(() => {
  const statsMap = new Map<string, CategoryStat>();

  for (const post of this.posts()) {
    const existing = statsMap.get(post.category);
    if (existing) {
      existing.count += 1;
      existing.totalLikes += post.likesCount;
    } else {
      statsMap.set(post.category, {
        name: post.category,
        count: 1,
        totalLikes: post.likesCount,
      });
    }
  }

  return Array.from(statsMap.values());
});


  getPostDetails(id: Signal<number | undefined>) {
    const resource = httpResource<Post>(
      () => {
        const postId = id();
        return postId ? `${this.apiUrl}/${postId}` : undefined;
      },
      {
        parse: (raw: unknown) => this.parsePost(raw as RawPost),
      }
    );

    const post = computed(() => {
      const current = resource.value();
      return current ? this.applyOverrides(current) : undefined;
    });

    return {
      post,
      isLoading: resource.isLoading,
      error: resource.error,
      reload: () => resource.reload(),
    };
  }

  // 1. Створення поста
  async createPost(dto: CreatePost): Promise<Post> {
    this._isSaving.set(true);
    try {
      const raw = await firstValueFrom(this.http.post<RawPost>(this.apiUrl, dto));
      const created = this.parsePost(raw);

      // Додаємо в поточний список, якщо активний фільтр "Усі" або збігається категорія
      const activeCategory = this._selectedCategory().toLowerCase();
      if (!activeCategory || created.category.toLowerCase() === activeCategory) {
        this.postsResource.update((posts) => [created, ...posts]);
      }

      return created;
    } finally {
      this._isSaving.set(false);
    }
  }

  // 2. Редагування поста
  async updatePost(postId: number, dto: UpdatePost): Promise<Post> {
    this._isSaving.set(true);
    try {
      const raw = await firstValueFrom(
        this.http.put<RawPost>(`${this.apiUrl}/${postId}`, dto)
      );
      const updated = this.parsePost(raw);

      // Оновлюємо в списку (або прибираємо, якщо категорія більше не підходить під фільтр)
      const activeCategory = this._selectedCategory().toLowerCase();
      this.postsResource.update((posts) => {
        if (activeCategory && updated.category.toLowerCase() !== activeCategory) {
          return posts.filter((p) => p.id !== postId);
        }
        return posts.map((p) => (p.id === postId ? updated : p));
      });

      // Зберігаємо актуальну версію для сторінки деталей
      this.postOverrides.update((map) => ({ ...map, [postId]: updated }));

      return updated;
    } finally {
      this._isSaving.set(false);
    }
  }

  // 3. Видалення поста (з оптимістичним оновленням і відкатом при помилці)
  async deletePost(postId: number): Promise<void> {
    const previousPosts = this.postsResource.value();

    // Миттєво прибираємо пост зі списку в UI
    this.postsResource.update((posts) => posts.filter((p) => p.id !== postId));

    try {
      await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${postId}`));

      // Прибираємо з localStorage та кешу перевизначень
      this.updateStoredLikedId(postId, false);
      this.postOverrides.update((map) => {
        const copy = { ...map };
        delete copy[postId];
        return copy;
      });
    } catch (err) {
      // Повертаємо список у попередній стан, якщо запит впав
      this.postsResource.set(previousPosts);
      throw err;
    }
  }

  isLikePending(postId: number): boolean {
    return this.pendingLikeIds().has(postId);
  }

  toggleLike(post: Pick<Post, 'id' | 'likesCount' | 'isLiked'>): void {
    const postId = post.id;
    if (this.pendingLikeIds().has(postId)) return;

    const currentLiked = Boolean(post.isLiked);
    const nextLiked = !currentLiked;
    const nextLikesCount = Math.max(0, post.likesCount + (nextLiked ? 1 : -1));
    const previousOverride = this.likeOverrides()[postId];

    this.setPending(postId, true);

    this.likeOverrides.update((map) => ({
      ...map,
      [postId]: { likesCount: nextLikesCount, isLiked: nextLiked },
    }));
    this.updateStoredLikedId(postId, nextLiked);

    const request$ = nextLiked
      ? this.http.post<{ likesCount?: number; isLiked?: boolean }>(`${this.apiUrl}/${postId}/like`, {})
      : this.http.delete<{ likesCount?: number; isLiked?: boolean }>(`${this.apiUrl}/${postId}/like`);

    request$.subscribe({
      next: (res) => {
        if (typeof res?.likesCount === 'number' || typeof res?.isLiked === 'boolean') {
          const finalLiked = res.isLiked ?? nextLiked;
          this.likeOverrides.update((map) => ({
            ...map,
            [postId]: {
              likesCount: res.likesCount ?? nextLikesCount,
              isLiked: finalLiked,
            },
          }));
          this.updateStoredLikedId(postId, finalLiked);
        }
        this.setPending(postId, false);
      },
      error: () => {
        this.likeOverrides.update((map) => {
          const copy = { ...map };
          if (previousOverride) {
            copy[postId] = previousOverride;
          } else {
            delete copy[postId];
          }
          return copy;
        });
        this.updateStoredLikedId(postId, currentLiked);
        this.setPending(postId, false);
      },
    });
  }

  setCategory(category: string): void {
    this._selectedCategory.set(category);
  }

  reload(): void {
    this.likeOverrides.set({});
    this.postOverrides.set({});
    this.postsResource.reload();
  }

  private applyOverrides(post: Post): Post {
    const base = this.postOverrides()[post.id] ?? post;
    const likeOverride = this.likeOverrides()[base.id];

    if (likeOverride) {
      return {
        ...base,
        likesCount: likeOverride.likesCount,
        isLiked: likeOverride.isLiked,
      };
    }

    return {
      ...base,
      isLiked: base.isLiked ?? this.storedLikedIds().has(base.id),
    };
  }

  private setPending(postId: number, isPending: boolean): void {
    this.pendingLikeIds.update((set) => {
      const next = new Set(set);
      isPending ? next.add(postId) : next.delete(postId);
      return next;
    });
  }

  private updateStoredLikedId(postId: number, isLiked: boolean): void {
    this.storedLikedIds.update((set) => {
      const next = new Set(set);
      isLiked ? next.add(postId) : next.delete(postId);
      localStorage.setItem(this.storageKey, JSON.stringify([...next]));
      return next;
    });
  }

  private loadLikedIdsFromStorage(): Set<number> {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? new Set<number>(JSON.parse(raw)) : new Set<number>();
    } catch {
      return new Set<number>();
    }
  }

  private parsePost(raw: RawPost): Post {
    return {
      ...raw,
      date: new Date(raw.date),
    };
  }
}











// export interface CategoryStat {
//   name: string;
//   count: number;
//   totalLikes: number; // бонус: можна рахувати одразу кілька метрик
// }


// type RawPost = Omit<Post, 'date'> & { date: string };

// @Injectable({ providedIn: 'root' })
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
//   // Фабричний метод для отримання одного поста за сигналом ID
//   getPostResource(id: Signal<number | undefined>) {
//     return httpResource<Post>(
//       () => {
//         const postId = id();
//         // Якщо id не задано (undefined або NaN), запит не виконується
//         return postId ? `${this.apiUrl}/${postId}` : undefined;
//       },
//       {
//         parse: (raw: unknown) => this.parsePost(raw as RawPost),
//       }
//     );
//   }
//   // Публічні сигнали стану для будь-яких компонентів
//   readonly posts = this.postsResource.value;
//   readonly isLoading = this.postsResource.isLoading;
//   readonly error = this.postsResource.error;


//   // Автоматичний перерахунок категорій при зміні posts()
//   readonly categoriesStats = computed<CategoryStat[]>(() => {
//     const map = new Map<string, CategoryStat>();

//     for (const post of this.posts()) {
//       const existing = map.get(post.category);
//       if (existing) {
//         existing.count += 1;
//         existing.totalLikes += post.likesCount;
//       } else {
//         map.set(post.category, {
//           name: post.category,
//           count: 1,
//           totalLikes: post.likesCount,
//         });
//       }
//     }

//     return Array.from(map.values());
//   });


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

//   likePost(postId: number): void {
//     this.postsResource.update((posts) =>
//       posts.map((post) =>
//         post.id === postId
//           ? { ...post, likesCount: post.likesCount + 1 }
//           : post
//       )
//     );
//   }

//   private parsePost(raw: RawPost): Post {
//     return {
//       ...raw,
//       date: new Date(raw.date),
//     };
//   }
// }




