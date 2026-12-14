import { Component, inject, signal, computed } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-auth-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.css'
})
export default class AuthFormComponent {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isLoginMode = signal(true);
  isLoading = signal(false);
  serverError = signal<string | null>(null);

  pageTitle = computed(() => (this.isLoginMode() ? 'Вхід у систему' : 'Реєстрація'));
  submitButtonText = computed(() => (this.isLoginMode() ? 'Увійти' : 'Створити акаунт'));

  form = this.fb.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['']
  });

  toggleMode() {
    this.isLoginMode.update((mode) => !mode);
    this.serverError.set(null);

    const nameControl = this.form.controls.name;
    const confirmControl = this.form.controls.confirmPassword;

    if (this.isLoginMode()) {
      nameControl.clearValidators();
      confirmControl.clearValidators();
      this.form.clearValidators();
    } else {
      nameControl.setValidators([Validators.required, Validators.minLength(2)]);
      confirmControl.setValidators([Validators.required]);
      this.form.setValidators([passwordMatchValidator]);
    }

    nameControl.updateValueAndValidity();
    confirmControl.updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.serverError.set(null);

    const { name, email, password } = this.form.getRawValue();
    const request$ = this.isLoginMode()
      ? this.authService.login({ email, password })
      : this.authService.register({ name, email, password });

    request$
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const target =
            returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')
              ? returnUrl
              : '/';
          this.router.navigateByUrl(target, { replaceUrl: true });
        },
        error: (err: HttpErrorResponse) => {
          this.serverError.set(err.error?.message || 'Помилка авторизації. Перевірте дані.');
        }
      });
  }

  hasError(controlName: keyof typeof this.form.controls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.dirty || control.touched);
  }
}
