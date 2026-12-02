import { Component,inject } from '@angular/core';
import { PostsService } from '../../core/services/posts.service';

@Component({
  selector: 'app-posts-header',
  imports: [],
  // templateUrl: './posts-header.html',
   template: `<header><div class="filters">
 <button (click)="postsService.setCategory('')"
>Усі</button>
 @for (cat of postsService.categoriesStats(); track cat.name) {
 <button [class.active]="postsService.selectedCategory() === cat.name" (click)="postsService.setCategory(cat.name)">
 {{ cat.name }} ({{ cat.count }})
 </button>
 }
 <button (click)="postsService.reload()">Оновити</button>
 </div>
 <p>
 Знайдено: {{ postsService.posts().length }} |
 Усього лайків: {{ postsService.totalLikes() }}
 </p>
 </header>

    <!-- <header>
      <div class="filters">
        <button
          [class.active]="postsService.selectedCategory() === ''"
          (click)="postsService.setCategory('')"
          >
        Усі
        </button>
        <button
        [class.active]="postsService.selectedCategory() === 'Angular'"
        (click)="postsService.setCategory('Angular')"
        >
        Angular
        </button>
        <button (click)="postsService.reload()">Оновити</button>
      </div>
      <p>
      Знайдено: {{ postsService.posts().length }} |
      Усього лайків: {{ postsService.totalLikes() }}
      </p>
    </header> -->
  `,
  styleUrl: './posts-header.css',
})
export class PostsHeader {
  readonly postsService = inject(PostsService);
}
