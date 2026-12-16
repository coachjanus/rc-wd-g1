import { Component, inject, signal, computed, effect } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { forkJoin, finalize } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';


function newPasswordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const next = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return next === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  standalone: true,
})
export default class Profile {
  private http = inject(HttpClient);
  private fb = inject(NonNullableFormBuilder);
  authService = inject(AuthService);

  isLoading = signal(false);
  logs = signal<string[]>([]);
  currentToken = signal<string | null>(this.authService.getToken());

  isSavingProfile = signal(false);
  profileMessage = signal<string | null>(null);
  profileError = signal<string | null>(null);

  isSavingPassword = signal(false);
  passwordMessage = signal<string | null>(null);
  passwordError = signal<string | null>(null);

  initials = computed(() => {
    const user = this.authService.currentUser();
    const source = user?.name || user?.email || '?';
    return source.trim().charAt(0).toUpperCase();
  });

  profileForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]]
  });

  passwordForm = this.fb.group(
    {
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: [newPasswordMatchValidator] }
  );


  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.profileForm.patchValue({ name: user.name ?? '' }, { emitEvent: false });
      }
    });
  }

  onSaveProfile() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSavingProfile.set(true);
    this.profileMessage.set(null);
    this.profileError.set(null);

    const { name } = this.profileForm.getRawValue();
    this.authService
      .updateProfile({ name })
      .pipe(finalize(() => this.isSavingProfile.set(false)))
      .subscribe({
        next: () => this.profileMessage.set('Дані профілю оновлено.'),
        error: (err: HttpErrorResponse) =>
          this.profileError.set(err.error?.message || 'Не вдалося зберегти зміни.')
      });
  }

  onChangePassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isSavingPassword.set(true);
    this.passwordMessage.set(null);
    this.passwordError.set(null);

    const { currentPassword, newPassword } = this.passwordForm.getRawValue();
    this.authService
      .changePassword({ currentPassword, newPassword })
      .pipe(finalize(() => this.isSavingPassword.set(false)))
      .subscribe({
        next: (res) => {
          this.passwordForm.reset();
          this.passwordMessage.set(res.message);
        },
        error: (err: HttpErrorResponse) =>
          this.passwordError.set(err.error?.message || 'Не вдалося змінити пароль.')
      });
  }


  // 1. Одиночний захищений запит
  fetchSingleData() {
    this.isLoading.set(true);
    this.addLog('Відправка одиночного запиту до /api/profile/data...');

    this.http
      .get<{ secretData: string }>('/api/profile/data')
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          this.addLog(`✅ Успіх: ${res.secretData}`);
          this.updateDisplayedToken();
        },
        error: (err) => this.addLog(`❌ Помилка: ${err.status} ${err.error?.message || ''}`)
      });
  }

  // 2. Три паралельні запити одночасно (тест черги та Race Condition)
  fetchParallelData() {
    this.isLoading.set(true);
    this.addLog('🚀 Запуск 3 паралельних запитів через forkJoin...');

    forkJoin({
      req1: this.http.get<{ secretData: string }>('/api/profile/data'),
      req2: this.http.get<{ secretData: string }>('/api/profile/data'),
      req3: this.http.get<{ secretData: string }>('/api/profile/data')
    })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => {
          this.addLog('✅ Усі 3 паралельні запити успішно виконані!');
          this.updateDisplayedToken();
        },
        error: (err) => this.addLog(`❌ Один із запитів впав: ${err.status}`)
      });
  }

  // 3. Імітація простроченого токена в localStorage
  corruptAccessToken() {
    localStorage.setItem('accessToken', 'expired-invalid-token');
    this.updateDisplayedToken();
    this.addLog('⚠️ accessToken у localStorage замінено на невалідний.');
  }

  // 4. Імітація простроченого refresh-токена (має викинути на /login)
  corruptBothTokens() {
    localStorage.setItem('accessToken', 'expired-access-token');
    localStorage.setItem('refreshToken', 'expired-refresh-token');
    this.updateDisplayedToken();
    this.addLog('🚨 Обидва токени зіпсовано. Наступний запит має розлогінити користувача.');
  }

  clearLogs() {
    this.logs.set([]);
  }

  private updateDisplayedToken() {
    this.currentToken.set(this.authService.getToken());
  }

  private addLog(message: string) {
    const time = new Date().toLocaleTimeString('uk-UA');
    this.logs.update((prev) => [`[${time}] ${message}`, ...prev]);
  }
}
