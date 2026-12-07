// src/app/features/blog/components/post-detail/post-detail.ts
import { Component, inject, input, effect } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { switchMap, of } from 'rxjs';
// import { Post } from '../../core/models/post';
import { BlogService } from '../../core/services/blog';
import { Comments } from '../comments/comments';
// import { CustomButton } from '../../../../shared/components/custom-button//custom-button';

import { Hovered } from '../../../../shared/directives/hovered.directive'; // Імпорт директиви

@Component({
  selector: 'app-post-detail',
  imports: [DatePipe, RouterModule, Comments, Hovered],
  templateUrl: './post-detail.html',
  styleUrl: './post-detail.scss',
})
export class PostDetail{
  // private route = inject(ActivatedRoute);
  protected blogService = inject(BlogService);
  // private destroyRef = inject(DestroyRef);

  // protected blogService = inject(BlogService);

  // Сигнали для реактивного стану сторінки
  // post = signal<Post | undefined>(undefined);

  // Отримуємо ID як Input-сигнал (автоматично підтягнеться з URL, якщо увімкнено withComponentInputBinding)
  id = input.required<string>();

  // loading = signal<boolean>(true);
  // error = signal<boolean>(false);

  constructor() {
    // effect автоматично викличе loadPostById щоразу, коли зміниться id
    effect(() => {
      const numericId = Number(this.id());
      if (!isNaN(numericId)) {
        this.blogService.loadPostById(numericId);
      }
    });
  }

  // ngOnInit(): void {
  //   this.route.paramMap
  //     .pipe(
  //       switchMap(params => {
  //         this.loading.set(true);
  //         this.error.set(false);
  //         const id = params.get('id');
  //         return id ? of(this.blogService.getPostById(id)) : of(undefined);
  //       }),
  //       takeUntilDestroyed(this.destroyRef)
  //     )
  //     .subscribe({
  //       next: (data) => {
  //         this.post.set(data);
  //         this.loading.set(false);
  //       },
  //       error: () => {
  //         this.error.set(true);
  //         this.loading.set(false);
  //       }
  //     });
  // }

}
