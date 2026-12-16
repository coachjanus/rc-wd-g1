import { Injectable, inject, signal, computed, DestroyRef } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, finalize, fromEvent, interval, filter, merge } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export type UserRole = 'user' | 'author' | 'admin';

export interface User {
  id: string;
  name?: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private readonly API_URL = '/api/auth';
  private readonly SILENT_REFRESH_MS = 10 * 60 * 1000; // Кожні 10 хв (accessToken живе 15 хв)

  private _currentUser = signal<User | null>(this.getUserFromStorage());
  private isSilentRefreshing = false;

  currentUser = this._currentUser.asReadonly();
  isAuthenticated = computed(() => !!this._currentUser() && !!this.getToken());
  isAdmin = computed(() => this._currentUser()?.role === 'admin');

  constructor() {
    this.initSilentRefresh();
  }

  login(credentials: { email: string; password: string }) {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, credentials)
      .pipe(tap((res) => this.handleAuthSuccess(res)));
  }

  register(data: RegisterPayload) {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/register`, data)
      .pipe(tap((res) => this.handleAuthSuccess(res)));
  }

  refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http
      .post<AuthResponse>(`${this.API_URL}/refresh`, { refreshToken })
      .pipe(tap((res) => this.handleAuthSuccess(res)));
  }

  updateProfile(data: { name: string }) {
  return this.http.patch<{ user: User }>('/api/profile', data).pipe(
    tap(({ user }) => {
      localStorage.setItem('user', JSON.stringify(user));
      this._currentUser.set(user);
    })
  );
}

changePassword(data: { currentPassword: string; newPassword: string }) {
  return this.http.patch<{ message: string }>('/api/profile/password', data);
}


// private readonly SILENT_REFRESH_MS = 10 * 60 * 1000;
// private readonly REFRESH_COOLDOWN_MS = 30 * 1000;

// private isSilentRefreshing = false;
// private lastRefreshAt = 0;

// silentRefresh() {
//   const now = Date.now();
//   const isCoolingDown = now - this.lastRefreshAt < this.REFRESH_COOLDOWN_MS;

//   if (this.isSilentRefreshing || isCoolingDown || !localStorage.getItem('refreshToken')) {
//     return;
//   }

//   this.isSilentRefreshing = true;
//   this.refreshToken()
//     .pipe(finalize(() => (this.isSilentRefreshing = false)))
//     .subscribe({
//       error: (err: HttpErrorResponse) => {
//         if (err.status === 401 || err.status === 403) {
//           this.logout();
//         }
//       }
//     });
// }



// logout() {
//   localStorage.removeItem('accessToken');
//   localStorage.removeItem('refreshToken');
//   localStorage.removeItem('user');
//   this.lastRefreshAt = 0;
//   this._currentUser.set(null);
//   this.router.navigate(['/login']);
// }

// private handleAuthSuccess(res: AuthResponse) {
//   localStorage.setItem('accessToken', res.accessToken);
//   localStorage.setItem('refreshToken', res.refreshToken);
//   localStorage.setItem('user', JSON.stringify(res.user));
//   this.lastRefreshAt = Date.now();
//   this._currentUser.set(res.user);
// }


  silentRefresh() {
    if (this.isSilentRefreshing || !localStorage.getItem('refreshToken')) {
      return;
    }

    this.isSilentRefreshing = true;
    this.refreshToken()
      .pipe(finalize(() => (this.isSilentRefreshing = false)))
      .subscribe({
        error: (err: HttpErrorResponse) => {
          // Розлогінюємо лише при відмові авторизації, а не при короткому збої мережі
          if (err.status === 401 || err.status === 403) {
            this.logout();
          }
        }
      });
  }

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private initSilentRefresh() {
    const onTabVisible$ = fromEvent(document, 'visibilitychange').pipe(
      filter(() => document.visibilityState === 'visible')
    );
    const onTimer$ = interval(this.SILENT_REFRESH_MS).pipe(
      filter(() => document.visibilityState === 'visible')
    );

    merge(onTabVisible$, onTimer$)
      .pipe(
        filter(() => this.isAuthenticated()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.silentRefresh());
  }

  private handleAuthSuccess(res: AuthResponse) {
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.user));
    this._currentUser.set(res.user);
  }

  private getUserFromStorage(): User | null {
    const userJson = localStorage.getItem('user');
    if (!userJson) return null;
    try {
      return JSON.parse(userJson) as User;
    } catch {
      return null;
    }
  }
}
