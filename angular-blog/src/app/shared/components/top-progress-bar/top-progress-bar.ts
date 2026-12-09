import { Component, inject } from '@angular/core';
import { NavigationLoaderService } from '../../../core/services/navigation-loader';

@Component({
  selector: 'app-top-progress-bar',
  standalone: true,
  template: `
    @if (loader.isLoading()) {
      <div
        class="progress-track"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label="Завантаження сторінки"
      >
        <div class="progress-bar"></div>
      </div>
    }
  `,
  styles: `
    .progress-track {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      z-index: 12000; /* Поверх NavbarComponent (z-index: 1000) та модальних вікон */
      background-color: rgba(37, 99, 235, 0.15);
      overflow: hidden;
      pointer-events: none;
    }

    .progress-bar {
      width: 40%;
      height: 100%;
      background-color: var(--accent-color, #2563eb);
      box-shadow: 0 0 8px var(--accent-color, #2563eb);
      animation: indeterminate 1.2s infinite ease-in-out;
    }

    @keyframes indeterminate {
      0% {
        transform: translateX(-100%);
      }
      50% {
        transform: translateX(100%) scaleX(1.4);
      }
      100% {
        transform: translateX(260%);
      }
    }
  `,
})
export class TopProgressBarComponent {
  protected readonly loader = inject(NavigationLoaderService);
}