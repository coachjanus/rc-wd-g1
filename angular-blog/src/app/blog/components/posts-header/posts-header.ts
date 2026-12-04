import { Component,inject } from '@angular/core';
import { PostsService } from '../../core/services/posts.service';

@Component({
  selector: 'app-posts-header',
  imports: [],
  template:`
  <header> 
      <div class="filters">
        <button (click)="postsService.setCategory('')">Усі</button>
        @for (stat of postsService.categoriesStats(); track stat.name) {
          <button type="button" [class.active]="postsService.selectedCategory() === stat.name" (click)="postsService.setCategory(stat.name)">
          {{ stat.name }} ({{ stat.count }} постів, {{ stat.totalLikes }})
          </button>
        }
        <button (click)="postsService.reload()">Оновити</button>
    </div>
    <p>
    Знайдено: {{ postsService.posts().length }} |
    Усього лайків: {{ postsService.totalLikes() }}
    </p>
  </header>
`,
})
    
export class PostsHeader {
  readonly postsService = inject(PostsService);
}
