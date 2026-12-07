// src/app/shared/pipes/reading-time-pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

// Час читання статті (ReadingTimePipe)
// Підраховує кількість слів у тексті та повертає орієнтовний час читання (за середнім темпом 200 слів/хв) із правильним відмінюванням українською мовою.

@Pipe({
  name: 'readingTime',
  standalone: true,
  pure: true // За замовчуванням true — кешує результат, доки не зміниться вхідний текст
})
export class ReadingTimePipe implements PipeTransform {
  transform(content: string | null | undefined, wordsPerMinute: number = 200): string {
    if (!content?.trim()) {
      return '1 хв читання';
    }

    const wordsCount = content.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(wordsCount / wordsPerMinute));

    return `${minutes} хв читання`;
  }
}