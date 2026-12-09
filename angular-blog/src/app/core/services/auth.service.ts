import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, of, tap, throwError } from 'rxjs';
// import { AuthResponse, LoginCredentials, User } from '../models/auth.model';
import { AuthResponse, LoginCredentials, User } from '../models/auth.model';  
import { SKIP_ERROR_TOAST } from '../interceptors/http-context.tokens';
// HttpContext token support is currently unavailable; keep auth requests on the default interceptor behavior.

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // Токен і дані користувача живуть виключно в оперативній пам'яті (захист від XSS)
  private readonly _currentUser = signal<User | null>(null);
  private readonly _token = signal<string | null>(null);

  // Публічні сигнали лише для читання (для гарду ролей, інтерсептора, навігації та директив)
  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token() && !!this._currentUser());

  login(credentials: LoginCredentials) {
    return this.http
      .post<AuthResponse>('/api/auth/login', credentials, {
        withCredentials: true, // Дозволяє браузеру зберегти HttpOnly refreshToken cookie
      })
      .pipe(
        tap((response) => {
          this.setSession(response);

          // Повертаємо користувача на сторінку, з якої його перенаправив authGuard, або в блог
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/posts';
          this.router.navigateByUrl(returnUrl);
        })
      );
  }

  refreshAccessToken() {
    return this.http
      .post<AuthResponse>(
        '/api/auth/refresh',
        {},
        {
          withCredentials: true,
          // Глушимо глобальний errorInterceptor, щоб при старті застосунку гість не бачив червоний тост
          context: new HttpContext().set(SKIP_ERROR_TOAST, true),
        }
      )
      .pipe(
        tap((response) => this.setSession(response)),
        catchError((err) => {
          this.clearSession();
          return throwError(() => err);
        })
      );
  }

  logout(): void {
    this.http
      .post(
        '/api/auth/logout',
        {},
        {
          withCredentials: true,
          context: new HttpContext().set(SKIP_ERROR_TOAST, true),
        }
      )
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.clearSession();
        this.router.navigate(['/login']);
      });
  }

  private setSession(response: AuthResponse): void {
    this._token.set(response.token);
    this._currentUser.set(response.user);
  }

  private clearSession(): void {
    this._token.set(null);
    this._currentUser.set(null);
  }
}
