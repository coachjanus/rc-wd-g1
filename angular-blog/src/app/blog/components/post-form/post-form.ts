// Компонент форми (post-form.ts)
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PostsService } from '../../core/services/posts.service';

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

  // Щоб повідомлення в toControlErrorSignal(...) для банера hasVisibleErrors() збігалися з [customMessages] у шаблоні (або якщо ви захочете перевикористати об'єкти повідомлень без дублювання), винесіть їх у константу ERROR_MESSAGES у компоненті:
  protected readonly errorMessages = {
    title: {
      required: 'Заголовок обов\'язковий.',
      minlength: 'Мінімум 5 символів.',
      maxlength: 'Максимум 120 символів.',
    },
    slug: {
      pattern: 'Дозволені лише латинські літери, цифри та дефіс',
    },
    author: {
      required: 'Вкажіть ім\'я автора.',
      minlength: 'Мінімум 2 символи.',
    },
    excerpt: {
      maxlength: 'Максимум 250 символів.',
    },
    imageUrl: {
      pattern: 'Посилання має починатися з http:// або https://',
    },
    content: {
      required: 'Текст статті обов\'язковий.',
      minlength: 'Мінімум 20 символів.',
    },
  } as const;

  readonly submitError = signal<string | null>(null);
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
  // Додайте сигнали для решти контролів у компонент, щоб hasVisibleErrors() враховував усю форму:
  protected readonly slugError = toControlErrorSignal(this.form.controls.slug, {
    pattern: 'Дозволені лише латинські літери, цифри та дефіс',
  });
  protected readonly categoryError = toControlErrorSignal(this.form.controls.category);

  protected readonly authorError = toControlErrorSignal(this.form.controls.author, {
    required: 'Вкажіть ім\'я автора.',
    minlength: 'Мінімум 2 символи.',
  });
  protected readonly excerptError = toControlErrorSignal(this.form.controls.excerpt, {
    maxlength: 'Максимум 250 символів.',
  });
  protected readonly imageUrlError = toControlErrorSignal(this.form.controls.imageUrl, {
    pattern: 'Посилання має починатися з http:// або https://',
  });
  protected readonly contentError = toControlErrorSignal(this.form.controls.content, {
    required: 'Текст статті обов\'язковий.',
    minlength: 'Мінімум 20 символів.',
  });
  // Зручно комбінувати в computed()
  protected readonly hasVisibleErrors = computed(() =>
    Boolean(
      this.titleError() ||
      this.slugError() ||
      this.categoryError() ||
      this.authorError() ||
      this.excerptError() ||
      this.imageUrlError() ||
      this.contentError()
    )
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
