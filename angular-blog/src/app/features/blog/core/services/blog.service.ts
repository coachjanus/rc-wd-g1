// src/app/features/blog/core/services/blog.service.ts
import { Injectable, Signal, signal } from '@angular/core';
import { delay, of } from 'rxjs';

import { Post } from '../../core/models/post';

@Injectable({
  providedIn: 'root' // Робить сервіс доступним глобально (Singleton)
})
export class BlogService {
  // 1. Внутрішній приватний сигнал для збереження статей
  private readonly _posts = signal<Post[]>([]);
  
  // 2. Публічний сигнал (лише для читання) для компонентів
  readonly posts = this._posts.asReadonly();

  // 3. Сигнал для відстеження стану завантаження (loading spinner)
  readonly isLoading = signal<boolean>(false);

  // Імітація початкової бази даних на сервері
  private  mockDatabase = signal<Post[]>([
    {
      id: 1,
      title: 'Знайомство з новим Control Flow в Angular',
      excerpt: 'Розбираємося, чому блоки @if та @for назавжди змінили спосіб написання шаблонів в Angular додатках.',
      category: 'Angular',
      content: 'Вміст статті 1...',
      date: new Date(2026, 10, 5),
      imageUrl: 'https://picsum.photos'
    },
    {
      id: 2,
      title: 'Як приручити View Encapsulation та :host стилі',
      excerpt: 'Повний гайд з ізоляції стилів: коли варто використовувати Emulated, а коли None чи ShadowDom.',
      category: 'CSS / Оформлення',
      content: 'Вміст статті 2...',
      date: new Date(2026, 10, 1),
      imageUrl: 'https://picsum.photos'
    },
    {
      id: 3,
      title: 'Оптимізація швидкодії веб-додатків у 2026 році',
      excerpt: 'Корисні поради та практичні кейси для зменшення розміру бандлу та покращення Core Web Vitals.',
      category: 'Performance',
      content: 'Вміст статті 3...',
      date: new Date(2026, 9, 28)
    }
  ]);

  // Метод для імітації HTTP GET запиту
  loadPosts(): void {
    this.isLoading.set(true);

    // Створюємо Observable з масиву та додаємо штучну затримку в 1.5 секунди
    of(this.mockDatabase())
      .pipe(delay(1500))
      .subscribe({
        next: (data) => {
          this._posts.set(data);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false)
      });
  }

  // Метод для імітації HTTP POST запиту (додавання статті)
  addPost(newPost: Omit<Post, 'id' | 'date'>): void {
    const createdPost: Post = {
      ...newPost,
      id: this._posts().length + 1,
      date: new Date()
    };

    // Оновлюємо стан додатка (додаємо на початок списку)
    this._posts.update(currentPosts => [createdPost, ...currentPosts]);
  }

  // Отримати одну статтю за ID
  getPostById(id: string): Post | undefined {
    // Якщо стаття вже є в локальному кеші сигналів, повертаємо її миттєво

    const cachedPost = this.mockDatabase().find(post => post.id === Number(id));
    if (cachedPost) {
      return cachedPost;
    }

    // Якщо стаття не знайдена в кеші, можна зробити запит до API (псевдокод)
    return undefined;
  }
}











// import { Signal, signal, Injectable } from '@angular/core';
// import { Post } from '../../core/models/post';

// @Injectable({
//   providedIn: 'root', // <-- This makes it available application-wide
// })
// export class BlogService {

  // 1. Початковий масив статей (загорнутий у Сигнал)
  // readonly allPosts = signal<Post[]>([
  //   {
  //     id: 1,
  //     title: 'Знайомство з новим Control Flow в Angular',
  //     excerpt: 'Розбираємося, чому блоки @if та @for назавжди змінили спосіб написання шаблонів в Angular додатках.',
  //     category: 'Angular',
  //     content: 'Вміст статті 1...',
  //     date: new Date(2026, 10, 5),
  //     imageUrl: 'https://picsum.photos'
  //   },
  //   {
  //     id: 2,
  //     title: 'Як приручити View Encapsulation та :host стилі',
  //     excerpt: 'Повний гайд з ізоляції стилів: коли варто використовувати Emulated, а коли None чи ShadowDom.',
  //     category: 'CSS / Оформлення',
  //     content: 'Вміст статті 2...',
  //     date: new Date(2026, 11, 10),
  //     imageUrl: 'https://picsum.photos'
  //   },
  //   {
  //     id: 3,
  //     title: 'Оптимізація швидкодії веб-додатків у 2027 році',
  //     excerpt: 'Корисні поради та практичні кейси для зменшення розміру бандлу та покращення Core Web Vitals.',
  //     category: 'Performance',
  //     content: 'Вміст статті 3...',
  //     date: new Date(2026, 9, 28)
  //   }
  // ]);


  // Отримати всі статті (з реального API або локального JSON)
  // getPosts(): Signal<Post[]> {
  //   return this.allPosts;
  // }

  // Отримати одну статтю за ID
//   getPostById(id: string): Post | undefined {
//     // Якщо стаття вже є в локальному кеші сигналів, повертаємо її миттєво
//     const cachedPost = this.getPosts()().find(post => post.id === Number(id));
//     if (cachedPost) {
//       return cachedPost;
//     }

//     // Якщо стаття не знайдена в кеші, можна зробити запит до API (псевдокод)
//     return undefined;
//   }
// }