import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  standalone: true,
  pure: true
})
export class TruncatePipe implements PipeTransform {
  /**
   * Обрізає текст до вказаної довжини без розриву слів.
   * @param value Вхідний рядок.
   * @param limit Максимальна кількість символів (за замовчуванням 120).
   * @param completeWords Чи зберігати цілі слова (за замовчуванням true).
   * @param ellipsis Символ або рядок завершення (за замовчуванням '...').
   */
  transform(
    value: string | null | undefined,
    limit: number = 120,
    completeWords: boolean = true,
    ellipsis: string = '...'
  ): string {
    if (!value) {
      return '';
    }

    const trimmed = value.trim();
    if (trimmed.length <= limit) {
      return trimmed;
    }

    let truncated = trimmed.slice(0, limit);

    // Якщо ввімкнено режим цілих слів — відкочуємося до останнього пробілу
    if (completeWords) {
      const lastSpaceIndex = truncated.lastIndexOf(' ');
      if (lastSpaceIndex > 0) {
        truncated = truncated.slice(0, lastSpaceIndex);
      }
    }

    // Прибираємо зайві розділові знаки в кінці перед трикрапкою (наприклад, кому чи крапку)
    truncated = truncated.replace(/[.,!?;:\s]+$/, '');

    return `${truncated}${ellipsis}`;
  }
}
