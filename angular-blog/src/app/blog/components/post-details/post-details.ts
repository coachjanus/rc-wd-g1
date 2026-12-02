import { Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PostsService } from '../../core/services/posts.service';


@Component({
  selector: 'app-post-details',
  imports: [DatePipe],
  template:` @if (postResource.isLoading()) {
 <p>Завантаження статті...</p>
 } @else if (postResource.error()) {
 <p>Статтю не знайдено або сталася помилка.</p>
 } @else if (postResource.value(); as post) {
 <article>
 @if (post.imageUrl) {
 <img [src]="post.imageUrl" [alt]="post.title" />
 }
 <span>{{ post.category }}</span>
 <h1>{{ post.title }}</h1>
 <p>{{ post.author }} • {{ post.date | date: 'dd.MM.yyyy' }}</p>
 <div class
="content"
>{{ post.content }}</div>
 <p> {{ post.likesCount }}</p>
 </article>
 }`,})

export class PostDetails {
  private readonly postsService = inject(PostsService);
// Параметр маршруту (наприклад, з withComponentInputBinding())
 id = input.required<string>();
// Перетворюємо рядок з URL на число
private readonly numericId = computed(() => {
 const parsed = Number(this.id());
 return Number.isFinite(parsed) ? parsed : undefined;
 });
// Створюємо ресурс у полі класу (в injection context)
readonly postResource = this.postsService.getPostResource(this.numericId);
}
