// src/app/features/blog/core/services/blog.ts
import { Injectable, signal, inject } from '@angular/core';
// import { Post } from '../../core/models/post';
// використовуємо of(MOCK_POSTS).pipe(delay(1500)). Затримка в 1.5 секунди дозволить вам наочно побачити роботу isLoading().
import { delay, finalize, map } from 'rxjs';
import { Post } from '../../core/models/mock-posts';

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root', // Робить сервіс доступним у всьому додатку як Singleton (єдиний екземпляр)
})
// providedIn: 'root' також підтримує tree-shaking - якщо сервіс ніде не використовується, Angular не включить його у фінальну збірку.

export class BlogService {

  // Імітуємо таблицю в базі даних у пам'яті сервісу
  // private dbPosts: Post[] = [...MOCK_POSTS];

  private http: HttpClient = inject(HttpClient);

  // getPosts(): Observable<Post[]> {
  //   return this.http.get<Post[]>('/api/posts');
  // }
getPosts(): Observable<Post[]> {
  return this.http.get<Post[]>('/api/posts').pipe(
    map(posts => posts.map(post => ({
      ...post,
      date: new Date(post.date) // Convert string to Date object
    })))
  );
}
// Use the '$' suffix convention for Observables
private dbPosts$: Observable<Post[]> = this.getPosts();


  // getPosts() {
  //   return this.http.get('/api/posts');
  // }

  // private dbPosts: Post[] = this.getPosts();
// Type 'Observable<Object>' is missing the following properties from type 'Post[]': length, pop, push, concat, and 28 more.ts(2740)
// (property) BlogService.dbPosts: Post[]

  private loadingSignal = signal<boolean>(false);
  readonly isLoading = this.loadingSignal.asReadonly();

  private postsSignal = signal<Post[]>([]);
  readonly posts = this.postsSignal.asReadonly();

  // Сигнал для одного конкретного допису
  private selectedPostSignal = signal<Post | null>(null);
  readonly selectedPost = this.selectedPostSignal.asReadonly();

  // Сигнал помилки (наприклад, 404 Не знайдено)
  private errorSignal = signal<string | null>(null);
  readonly error = this.errorSignal.asReadonly();

  // Отримання всіх дописів (імітація GET-запиту)
  loadPosts(): void {
    this.loadingSignal.set(true);

    this.dbPosts$
      .pipe(
        delay(1500), // Імітація затримки мережі 1.5 сек
        finalize(() => this.loadingSignal.set(false))
      )
      .subscribe((posts: Post[]) => {
        this.postsSignal.set(posts);
      });
  }

  // Метод отримання допису за ID
  loadPostById(id: number): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    this.selectedPostSignal.set(null); // Очищаємо попередній допис перед новим запитом

    this.dbPosts$
      .pipe(
        map(posts => posts.find(post => post.id === id) ?? null),
        delay(800), // Імітуємо затримку запиту
        finalize(() => this.loadingSignal.set(false))
      )
      .subscribe((post: Post | null) => {
        if (post) {
          this.selectedPostSignal.set(post);
        } else {
          this.errorSignal.set(`Допис з ідентифікатором #${id} не знайдено.`);
        }
      });
  }

  // Додавання нового допису (імітація POST-запиту)
  // addPost(newPost: Omit<Post, 'id' | 'date'>): void {
  //   this.loadingSignal.set(true);

  //   const createdPost: Post = {
  //     ...newPost,
  //     id: Date.now(), // Генеруємо унікальний ID
  //     date: new Date()
  //   };

  //   of(createdPost)
  //     .pipe(
  //       delay(800),
  //       finalize(() => this.loadingSignal.set(false))
  //     )
  //     .subscribe((post: Post) => {
  //       this.dbPosts$ = [post, ...this.dbPosts$];
  //       this.postsSignal.set(this.dbPosts);
  //     });
  // }

}
