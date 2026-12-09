import { Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PostsService } from '../../core/services/posts.service';

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <a routerLink="/posts">← До списку постів</a>

    @if (details.isLoading()) {
      <p>Завантаження статті...</p>
    } @else if (details.error()) {
      <p>Статтю не знайдено або сталася помилка.</p>
    } @else if (details.post(); as post) {
      <article>
        @if (post.imageUrl) {
          <img [src]="post.imageUrl" [alt]="post.title" />
        }
        <span>{{ post.category }}</span>
        <h1>{{ post.title }}</h1>
        <p>{{ post.author }} • {{ post.date | date: 'dd.MM.yyyy' }}</p>

        <div class="content">{{ post.content }}</div>

        <button
          type="button"
          [class.liked]="post.isLiked"
          [attr.aria-pressed]="post.isLiked"
          [disabled]="postsService.isLikePending(post.id)"
          (click)="postsService.toggleLike(post)"
        >
          {{ post.isLiked ? '❤️' : '🤍' }} {{ post.likesCount }}
        </button>
      </article>
    }
  `,
})
export default class PostDetailsComponent {
  readonly postsService = inject(PostsService);

  // Параметр маршруту (наприклад, з withComponentInputBinding())
  id = input.required<string>();

  // Перетворюємо рядок з URL на число
  private readonly numericId = computed(() => {
    const parsed = Number(this.id());
    return Number.isFinite(parsed) ? parsed : undefined;
  });

  // Використовуємо getPostDetails, який повертає синхронізований сигнал post
  readonly details = this.postsService.getPostDetails(this.numericId);
}
