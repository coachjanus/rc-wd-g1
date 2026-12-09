import { Injectable, inject, signal } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({ providedIn: 'root' })
export class NavigationLoaderService {
  private readonly router = inject(Router);
  private showTimeout: ReturnType<typeof setTimeout> | null = null;

  private readonly _isLoading = signal(false);
  readonly isLoading = this._isLoading.asReadonly();

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.startLoading();
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        this.stopLoading();
      }
    });
  }

  private startLoading(): void {
    this.clearTimer();
    // Затримка 150 мс захищає від миготіння смужки при миттєвих переходах із кешу
    this.showTimeout = setTimeout(() => {
      this._isLoading.set(true);
    }, 150);
  }

  private stopLoading(): void {
    this.clearTimer();
    this._isLoading.set(false);
  }

  private clearTimer(): void {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = null;
    }
  }
}