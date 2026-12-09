import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="not-found-card">
      <div class="error-code">404</div>
      <h1>Сторінку не знайдено</h1>

      <p class="description">
        На жаль, сторінки за адресою
        <code>{{ currentUrl }}</code>
        не існує, або статтю було видалено.
      </p>

      <div class="actions">
        <a routerLink="/posts" class="btn-primary">На головну блогу</a>

        <button type="button" class="btn-secondary" (click)="goBack()">
          ← Повернутися назад
        </button>
      </div>
    </section>
  `,
  styles: `
    .not-found-card {
      max-width: 520px;
      margin: 3.5rem auto;
      padding: 2.5rem 2rem;
      text-align: center;
      background-color: var(--bg-surface, #ffffff);
      border: 1px solid var(--border-color, #e2e8f0);
      border-radius: 0.75rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.08);
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }

    .error-code {
      font-size: 4.5rem;
      font-weight: 800;
      line-height: 1;
      color: var(--accent-color, #2563eb);
      margin-bottom: 0.75rem;
    }

    h1 {
      margin: 0 0 1rem;
      font-size: 1.5rem;
      color: var(--text-primary, #1e293b);
    }

    .description {
      margin: 0 0 1.75rem;
      color: var(--text-secondary, #475569);
      line-height: 1.6;
      font-size: 0.95rem;
    }

    code {
      display: inline-block;
      margin: 0.2rem 0;
      padding: 0.15rem 0.45rem;
      border-radius: 0.25rem;
      background-color: var(--bg-hover, #f1f5f9);
      color: var(--text-primary, #1e293b);
      font-size: 0.88rem;
      word-break: break-all;
    }

    .actions {
      display: flex;
      justify-content: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .btn-primary,
    .btn-secondary {
      padding: 0.55rem 1.2rem;
      border-radius: 0.5rem;
      font-size: 0.95rem;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      transition: opacity 0.15s, background-color 0.15s;
    }

    .btn-primary {
      background-color: var(--accent-color, #2563eb);
      color: #ffffff;
      border: 1px solid transparent;
    }

    .btn-primary:hover {
      opacity: 0.92;
    }

    .btn-secondary {
      background-color: transparent;
      border: 1px solid var(--input-border, #cbd5e1);
      color: var(--text-secondary, #475569);
    }

    .btn-secondary:hover {
      background-color: var(--bg-hover, #f1f5f9);
    }
  `,
})
export class NotFoundComponent {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly currentUrl = this.router.url;

  protected goBack(): void {
    this.location.back();
  }
}