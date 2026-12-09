import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
// import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="login-wrapper">
      <div class="login-card">
        <h1>Вхід у систему</h1>
        <p class="subtitle">Увійдіть, щоб публікувати статті та керувати коментарями</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          <!-- Поле Email -->
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="author@blog.ua"
              autocomplete="email"
              [class.invalid]="isFieldInvalid('email')"
            />
            @if (isFieldInvalid('email')) {
              <span class="field-error">Введіть коректну електронну адресу</span>
            }
          </div>

          <!-- Поле Пароль із перемикачем видимості -->
          <div class="form-group">
            <label for="password">Пароль</label>
            <div class="password-wrapper">
              <input
                id="password"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                placeholder="Мінімум 6 символів"
                autocomplete="current-password"
                [class.invalid]="isFieldInvalid('password')"
              />
              <button
                type="button"
                class="btn-eye"
                (click)="togglePasswordVisibility()"
                [attr.aria-label]="showPassword() ? 'Приховати пароль' : 'Показати пароль'"
              >
                {{ showPassword() ? '🙈' : '👁️' }}
              </button>
            </div>
            @if (isFieldInvalid('password')) {
              <span class="field-error">Пароль має містити щонайменше 6 символів</span>
            }
          </div>

          <!-- Помилка автентифікації (401 від сервера) -->
          @if (errorMessage()) {
            <div class="auth-error" role="alert">
              {{ errorMessage() }}
            </div>
          }

          <button
            type="submit"
            class="btn-submit"
            [disabled]="form.invalid || isLoading()"
          >
            {{ isLoading() ? 'Виконується вхід...' : 'Увійти' }}
          </button>
        </form>

        <!-- Швидкий вхід для локального тестування ролей -->
        <div class="demo-accounts">
          <p>Тестові акаунти (пароль: <code>123456</code>):</p>
          <div class="demo-buttons">
            <button type="button" (click)="fillDemo('author@blog.ua')">
              Олена (Author)
            </button>
            <button type="button" (click)="fillDemo('admin@blog.ua')">
              Адмін (Admin)
            </button>
          </div>
        </div>

        <div class="back-link">
          <a routerLink="/posts">← Повернутися до списку статей</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .login-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 140px);
      padding: 1rem;
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background-color: var(--bg-surface, #ffffff);
      color: var(--text-primary, #1e293b);
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 0.75rem;
      padding: 2rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.08);
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }

    h1 {
      margin: 0 0 0.4rem;
      font-size: 1.5rem;
      text-align: center;
    }

    .subtitle {
      margin: 0 0 1.5rem;
      font-size: 0.9rem;
      color: var(--text-muted, #64748b);
      text-align: center;
    }

    .form-group {
      margin-bottom: 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    label {
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-secondary, #475569);
    }

    input {
      width: 100%;
      box-sizing: border-box;
      padding: 0.6rem 0.75rem;
      background-color: var(--bg-page, #f8fafc);
      color: var(--text-primary, #1e293b);
      border: 1px solid var(--input-border, #cbd5e1);
      border-radius: 0.5rem;
      font-size: 0.95rem;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    input:focus {
      border-color: var(--accent-color, #2563eb);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    }

    input.invalid {
      border-color: #dc2626;
    }

    .password-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .password-wrapper input {
      padding-right: 2.5rem;
    }

    .btn-eye {
      position: absolute;
      right: 0.5rem;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1.05rem;
      padding: 0.25rem;
      line-height: 1;
    }

    .field-error {
      font-size: 0.8rem;
      color: #dc2626;
    }

    .auth-error {
      margin-bottom: 1rem;
      padding: 0.65rem 0.85rem;
      border-radius: 0.5rem;
      background-color: rgba(220, 38, 38, 0.12);
      border: 1px solid rgba(220, 38, 38, 0.35);
      color: #dc2626;
      font-size: 0.88rem;
      text-align: center;
    }

    .btn-submit {
      width: 100%;
      padding: 0.65rem;
      border: none;
      border-radius: 0.5rem;
      background-color: var(--accent-color, #2563eb);
      color: #ffffff;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.15s;
    }

    .btn-submit:hover:not(:disabled) {
      opacity: 0.92;
    }

    .btn-submit:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .demo-accounts {
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color, #e2e8f0);
      font-size: 0.82rem;
      color: var(--text-muted, #64748b);
      text-align: center;
    }

    .demo-accounts p {
      margin: 0 0 0.6rem;
    }

    .demo-buttons {
      display: flex;
      gap: 0.5rem;
      justify-content: center;
    }

    .demo-buttons button {
      padding: 0.35rem 0.65rem;
      font-size: 0.8rem;
      border-radius: 0.375rem;
      background-color: var(--bg-hover, #f1f5f9);
      color: var(--text-secondary, #475569);
      border: 1px solid var(--input-border, #cbd5e1);
      cursor: pointer;
    }

    .demo-buttons button:hover {
      border-color: var(--accent-color, #2563eb);
      color: var(--accent-color, #2563eb);
    }

    .back-link {
      margin-top: 1.25rem;
      text-align: center;
    }

    .back-link a {
      font-size: 0.85rem;
      color: var(--text-muted, #64748b);
      text-decoration: none;
    }

    .back-link a:hover {
      color: var(--accent-color, #2563eb);
      text-decoration: underline;
    }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  // private readonly toast = inject(ToastService);

  protected readonly isLoading = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected isFieldInvalid(fieldName: 'email' | 'password'): boolean {
    const control = this.form.controls[fieldName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  protected fillDemo(email: string): void {
    this.form.patchValue({ email, password: '123456' });
    this.errorMessage.set(null);
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        // this.toast.success(`Вітаємо, ${response.user.name}!`);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err.error?.message || 'Невірний email або пароль. Перевірте введені дані.'
        );
      },
    });
  }
}
