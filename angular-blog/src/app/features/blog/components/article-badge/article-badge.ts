// import { Component, input, booleanAttribute, numberAttribute } from '@angular/core';
import {
  Component,
  input,
  computed,
  booleanAttribute,
  ChangeDetectionStrategy
} from '@angular/core';

export type BadgeType = 'new' | 'featured' | 'popular';

@Component({
  selector: 'app-article-badge',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (shouldShow()) {
      <span class="article-badge" [class]="badgeConfig().cssClass">
        <span class="badge-icon">{{ badgeConfig().icon }}</span>
        <span class="badge-text">{{ badgeConfig().label }}</span>
      </span>
    }
  `,
  styles: [`
    .article-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 50px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      line-height: 1;
    }

    .badge-new {
      background-color: #dcfce7;
      color: #15803d;
      border: 1px solid #86efac;
    }

    .badge-featured {
      background-color: #fef3c7;
      color: #b45309;
      border: 1px solid #fcd34d;
    }

    .badge-popular {
      background-color: #fee2e2;
      color: #b91c1c;
      border: 1px solid #fca5a5;
    }
  `]
})
// export class ArticleBadge {
//   // Використовуємо сучасний Signal Input. Кваліфікатор .required() гарантує, 
//   // що батьківський компонент обов'язково має передати значення.
//   // isFeatured = input.required<booleanAttribute>();
//   // priority = input.required<numberAttribute>();

//   // Автоматично перетворює рядок "true" або порожній атрибут на boolean
//   isFeatured = input(false, { transform: booleanAttribute });

//   // Перетворює рядок "5" на число 5
//   priority = input(1, { transform: numberAttribute });

//   // Внутрішня назва поля — postSlug, але в шаблоні передається як [slug]="..."
//   postSlug = input.required<string>({ alias: 'slug' });
// }

export class ArticleBadge {
  // Тип бейджа
  type = input<BadgeType>('new');

  // Дозволяє передавати власний текст замість стандартного
  customLabel = input<string>('');

  // Дата публікації статті (для автоматичного визначення, чи стаття свіжа)
  // publishedDate = input<string>();

  // Приймає як рядок ('2026-11-15'), так і об'єкт Date
  publishedDate = input<string | Date>();

  private isRecent = computed(() => {
    const rawDate = this.publishedDate();
    if (!rawDate) return false;

    // Якщо передано об'єкт Date — беремо getTime(), якщо рядок — парсимо через new Date()
    const postTime = rawDate instanceof Date 
      ? rawDate.getTime() 
      : new Date(rawDate).getTime();

    if (Number.isNaN(postTime)) return false;

    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return Date.now() - postTime <= sevenDaysMs;
  });

  // Булевий атрибут для швидкого увімкнення без прив'язки [isFeatured]="true"
  isFeatured = input(false, { transform: booleanAttribute });

  // Перевіряє, чи стаття опублікована протягом останніх 7 днів
  // private isRecent = computed(() => {
  //   const dateStr = this.publishedDate();
  //   if (!dateStr) return false;

  //   const postTime = new Date(dateStr).getTime();
  //   const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  //   return Date.now() - postTime <= sevenDaysMs;
  // });

  // Визначає, чи потрібно показувати бейдж на екрані
  shouldShow = computed(() => {
    if (this.isFeatured()) return true;
    if (this.type() === 'new' && this.publishedDate()) {
      return this.isRecent();
    }
    return true;
  });

  // Повертає іконку, текст і CSS-клас відповідно до типу
  badgeConfig = computed(() => {
    const activeType: BadgeType = this.isFeatured() ? 'featured' : this.type();
    const override = this.customLabel().trim();

    switch (activeType) {
      case 'featured':
        return {
          icon: '⭐',
          label: override || 'Вибір редакції',
          cssClass: 'badge-featured'
        };
      case 'popular':
        return {
          icon: '🔥',
          label: override || 'Популярне',
          cssClass: 'badge-popular'
        };
      case 'new':
      default:
        return {
          icon: '✨',
          label: override || 'Нове',
          cssClass: 'badge-new'
        };
    }
  });
}
