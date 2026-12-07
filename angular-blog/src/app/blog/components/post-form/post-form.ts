
// Компонент форми (post-form.component.ts)
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PostsService } from '../../core/services/posts.service';
import { getControlErrorMessage } from '../../../shared/helpers/msg';
import { FieldError } from '../field-error/field-error';
import { toControlErrorSignal } from '../../../shared/helpers/form-error.signal';

@Component({
  selector: 'app-post-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldError],

  templateUrl: './post-form.html',
  styleUrl: './post-form.css',
})
export class PostForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  readonly postsService = inject(PostsService);

  // Параметр маршруту :id (необов'язковий: є при редагуванні, відсутній при створенні)
  id = input<string>();

  readonly numericId = computed(() => {
    const raw = this.id();
    if (!raw) return undefined;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : undefined;
  });

  readonly isEditMode = computed(() => this.numericId() !== undefined);

  // Завантажуємо пост, якщо це режим редагування
  readonly details = this.postsService.getPostDetails(this.numericId);

  readonly submitError = signal<string | null>(null);

  // У класі компонента
  getError = getControlErrorMessage;  

  readonly categories = ['Angular', 'TypeScript', 'JavaScript', 'CSS'];

  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(120)]],
    slug: ['', [Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]],
    category: ['Angular', [Validators.required]],
    author: ['', [Validators.required, Validators.minLength(2)]],
    excerpt: ['', [Validators.maxLength(250)]],
    imageUrl: ['', [Validators.pattern(/^https?:\/\/.+/)]],
    content: ['', [Validators.required, Validators.minLength(20)]],
  });

  constructor() {
    // Заповнюємо форму даними поста, коли вони завантажаться в режимі редагування
    effect(() => {
      const post = this.details.post();
      if (post && this.isEditMode()) {
        this.form.patchValue({
          title: post.title,
          slug: post.slug,
          category: post.category,
          author: post.author,
          excerpt: post.excerpt,
          imageUrl: post.imageUrl ?? '',
          content: post.content,
        });
      }
    });
  }

   // Реактивні сигнали помилок для кожного контрола
  protected readonly titleError = toControlErrorSignal(this.form.controls.title, {
    minlength: 'Заголовок має містити щонайменше 5 символів',
  });
  protected readonly slugError = toControlErrorSignal(this.form.controls.slug, {
    pattern: 'Дозволені лише латинські літери, цифри та дефіс',
  });
  protected readonly categoryError = toControlErrorSignal(this.form.controls.category);

  // Зручно комбінувати в computed()
  protected readonly hasVisibleErrors = computed(
    () => Boolean(this.titleError() || this.slugError() || this.categoryError()),
  );

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitError.set(null);
    const rawValue = this.form.getRawValue();

    // Очищаємо порожні необов'язкові поля
    const payload = {
      title: rawValue.title,
      slug: rawValue.slug || undefined,
      category: rawValue.category,
      author: rawValue.author,
      content: rawValue.content,
      excerpt: rawValue.excerpt || undefined,
      imageUrl: rawValue.imageUrl || undefined,
    };

    try {
      const postId = this.numericId();

      if (postId !== undefined) {
        const updated = await this.postsService.updatePost(postId, payload);
        await this.router.navigate(['/posts', updated.id]);
      } else {
        const created = await this.postsService.createPost(payload);
        await this.router.navigate(['/posts', created.id]);
      }
    } catch {
      this.submitError.set('Не вдалося зберегти публікацію. Перевірте з’єднання з сервером.');
    }
  }
}









// // validation-messages.ts
// import { ValidationErrors } from '@angular/forms';

// export const DEFAULT_ERROR_MESSAGES: Record<string, (err: any) => string> = {
//   required: () => "Це поле обов'язкове",
//   email: () => 'Введіть коректну електронну адресу',
//   minlength: (err) => `Мінімальна довжина — ${err.requiredLength} символів (зараз ${err.actualLength})`,
//   maxlength: (err) => `Максимальна довжина — ${err.requiredLength} символів`,
//   min: (err) => `Значення має бути не меншим за ${err.min}`,
//   max: (err) => `Значення має бути не більшим за ${err.max}`,
//   pattern: () => 'Невірний формат даних',
//   serverError: (err) => (typeof err === 'string' ? err : 'Помилка перевірки на сервері'),
// };
// export function resolveErrorMessage(
//   errors: ValidationErrors | null,
//   customMessages?: Record<string, string>,
// ): string | null {
//   if (!errors) return null;

//   const firstKey = Object.keys(errors)[0];
//   if (!firstKey) return null;

//   if (customMessages?.[firstKey]) {
//     return customMessages[firstKey];
//   }

//   const formatter = DEFAULT_ERROR_MESSAGES[firstKey];
//   return formatter ? formatter(errors[firstKey]) : 'Некоректне значення';
// }
