// Компонент навігації (src/app/shared/components/navbar/navbar.ts)
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../auth/core/services/auth.service';
import { HasRoleDirective } from '../../../../core/directives/has-role.directive';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, HasRoleDirective],
  template: `
    <header class="navbar">
      <div class="navbar-container">
        <!-- Логотип блогу -->
        <a routerLink="/posts" class="brand" (click)="closeMobileMenu()">
          IT-Блог
        </a>

        <!-- Кнопка бургер-меню для мобільних екранів -->
        <button
          type="button"
          class="menu-toggle"
          (click)="toggleMobileMenu()"
          [attr.aria-expanded]="isMobileMenuOpen()"
          aria-label="Відкрити меню навігації"
        >
          {{ isMobileMenuOpen() ? '✕' : '☰' }}
        </button>

        <!-- Основна навігація -->
        <nav class="nav-links" [class.open]="isMobileMenuOpen()">
          <a
            routerLink="/posts"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            (click)="closeMobileMenu()"
          >
            Усі статті
          </a>

          <!-- Пункти меню лише для авторів та адміністраторів -->

          <a
            *appHasRole="['author', 'admin']"
            routerLink="/posts/new"
            routerLinkActive="active"
            (click)="closeMobileMenu()"
          >
            + Нова стаття
          </a>

          <a
            *appHasRole="['author', 'admin']"
            routerLink="/profile"
            routerLinkActive="active"
            (click)="closeMobileMenu()"
          >
            Кабінет
          </a>

          <div class="auth-actions">
            @if (authService.isAuthenticated()) {
              <span class="user-badge">
                {{ authService.currentUser()?.name || authService.currentUser()?.email }}
                <small>({{ authService.currentUser()?.role }})</small>
              </span>

              <button type="button" class="btn-logout" (click)="onLogout()">
                Вийти
              </button>
            } @else {
              <a
                routerLink="/login"
                routerLinkActive="active"
                class="btn-login"
                (click)="closeMobileMenu()"
              >
                Увійти
              </a>
            }
          </div>
   
        </nav>
      </div>
    </header>
  `,
  styles: `
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background-color: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .navbar-container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0.75rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .brand {
      font-size: 1.25rem;
      font-weight: 700;
      color: #1e293b;
      text-decoration: none;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .nav-links a {
      color: #475569;
      text-decoration: none;
      font-weight: 500;
      padding: 0.35rem 0.5rem;
      border-radius: 0.375rem;
      transition: color 0.15s, background-color 0.15s;
    }

    .nav-links a:hover {
      color: #2563eb;
      background-color: #f1f5f9;
    }

    .nav-links a.active {
      color: #2563eb;
      font-weight: 600;
      background-color: #eff6ff;
    }

    .auth-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-left: 0.5rem;
      padding-left: 1rem;
      border-left: 1px solid #e2e8f0;
    }

    .user-badge {
      font-size: 0.9rem;
      color: #334155;
      font-weight: 500;
    }

    .user-badge small {
      color: #64748b;
    }

    .btn-login,
    .btn-logout {
      padding: 0.4rem 0.9rem;
      border-radius: 0.375rem;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
    }

    .btn-login {
      background-color: #2563eb;
      color: #ffffff !important;
    }

    .btn-login:hover {
      background-color: #1d4ed8 !important;
    }

    .btn-logout {
      background-color: transparent;
      border: 1px solid #cbd5e1;
      color: #475569;
    }

    .btn-logout:hover {
      background-color: #fee2e2;
      border-color: #fca5a5;
      color: #b91c1c;
    }

    .menu-toggle {
      display: none;
      background: none;
      border: 1px solid #cbd5e1;
      border-radius: 0.375rem;
      padding: 0.35rem 0.65rem;
      font-size: 1.1rem;
      cursor: pointer;
    }

    @media (max-width: 768px) {
      .menu-toggle {
        display: block;
      }

      .nav-links {
        display: none;
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        padding-top: 0.5rem;
      }

      .nav-links.open {
        display: flex;
      }

      .auth-actions {
        margin-left: 0;
        padding-left: 0;
        padding-top: 0.75rem;
        border-left: none;
        border-top: 1px solid #e2e8f0;
        justify-content: space-between;
      }
    }
  `,
})
export class NavbarComponent {
  protected readonly authService = inject(AuthService);
  protected readonly isMobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  onLogout(): void {
    this.closeMobileMenu();
    this.authService.logout();
  }
}