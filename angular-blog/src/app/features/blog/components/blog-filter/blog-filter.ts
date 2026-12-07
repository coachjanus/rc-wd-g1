// src/app/features/blog/components/blog-filter/blog-filter.ts

import { Component, output, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

export type SortOrder = 'latest' | 'oldest';

@Component({
  selector: 'app-blog-filter',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './blog-filter.html',
  styleUrl: './blog-filter.scss',
})
export class BlogFilter {
  // tags = ['Angular', 'TypeScript', 'RxJS', 'Всі'];
  
  // // Сучасний синтаксис власних подій (Angular 17.3+)
  // searchChanged = output<string>();
  // tagSelected = output<string>();

  // onSearch(event: Event) {
  //   const value = (event.target as HTMLInputElement).value;
  //   this.searchChanged.emit(value);
  // }

  // selectTag(tag: string) {
  //   this.tagSelected.emit(tag === 'Всі' ? '' : tag);
  // }
  // 1. Звичайний вхідний сигнал для списку доступних категорій
  categories = input.required<string[]>();

  // 2. Двосторонні сигнали (model), які синхронізуються з батьком автоматично
  searchQuery = model<string>('');
  selectedCategory = model<string>('Всі');
  sortBy = model<SortOrder>('latest');
  isGridView = model<boolean>(true);

  setCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  clearSearch(): void {
    this.searchQuery.set('');
  }

  toggleViewMode(): void {
    this.isGridView.update(v => !v);
  }

}
