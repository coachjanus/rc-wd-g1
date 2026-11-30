import { Injectable, signal, inject } from '@angular/core';
import { Post } from '../../features/blog/core/models/post';
import { map, delay, finalize, Observable } from 'rxjs';

import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})
export class BlogService {

  private http: HttpClient = inject(HttpClient);

  private loadingSignal = signal<boolean>(false);

  readonly isLoading = this.loadingSignal.asReadonly();

  // Внутрішній приватний сигнал для збереження статей, який може змінювати тільки сам сервіс
  private postsSignal = signal<Post[]>([]);

  // Публічний сигнал тільки для читання
  readonly posts = this.postsSignal.asReadonly();

  // Сигнал для одного конкретного допису
  private selectedPostSignal = signal<Post | null>(null);

  readonly selectedPost = this.selectedPostSignal.asReadonly();

  // Сигнал помилки (наприклад, 404 Не знайдено)
  private errorSignal = signal<string | null>(null);
  readonly error = this.errorSignal.asReadonly();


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
}
