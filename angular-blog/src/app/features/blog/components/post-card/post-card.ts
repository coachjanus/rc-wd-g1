// src/app/features/blog/components/post-card/post-card.ts
import { Component, input, output } from '@angular/core';
// Поєднаємо DatePipe, SlicePipe, TitleCasePipe та DecimalPipe:
import { DatePipe, DecimalPipe, SlicePipe, TitleCasePipe } from '@angular/common';
// імпортуємо інтерфейс, він винесений в окремий файл моделей
import { Post } from '../../core/models/mock-posts';
// Імпортуйте ArticleBadge у post-list.ts та додайте його в масив imports:
import { ArticleBadge } from '../article-badge/article-badge';
import { Selected } from '../../../../shared/directives/selected';
// Імпортуйте ReadingTimePipe у post-list.ts та додайте його в масив imports: 
import { ReadingTimePipe } from '../../../../shared/pipes/reading-time-pipe';
import { HighlightSearchPipe } from '../../../../shared/pipes/highlight-search-pipe';
import { TruncatePipe } from '../../../../shared/pipes/truncate-pipe';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'post-card',
  imports:[ 
    RouterLink,
    DatePipe,
    ArticleBadge,
    Selected,
    DecimalPipe,
    // SlicePipe,
    TitleCasePipe,
    ReadingTimePipe,
    HighlightSearchPipe,
    TruncatePipe
  ],
  templateUrl: './post-card.html',
  styleUrl: './post-card.scss',
})
export class PostCard {
  color = '';
  // Використовуємо сучасний Signal Input. Кваліфікатор .required() гарантує, 
  // що батьківський компонент обов'язково має передати об'єкт статті.

  post = input.required<Post>();
  searchQuery = input<string | undefined>(); // Передаємо сюди store.filters().query зі списку
}

