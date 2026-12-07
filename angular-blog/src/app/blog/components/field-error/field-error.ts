// src/app/blog/components/field-error/field-error.ts
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';
import { resolveErrorMessage } from '../../../shared/helpers/validation-messages';

@Component({
  selector: 'app-field-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (errorMessage(); as message) {
      <small class="field-error" role="alert">{{ message }}</small>
    }
  `,
  styles: `
    .field-error {
      display: block;
      margin-top: 0.25rem;
      color: #dc2626;
      font-size: 0.8125rem;
    }
  `,
})
export class FieldError {
  control = input.required<AbstractControl>();
  customMessages = input<Record<string, string>>();

  // Перетворюємо потік подій контрола в сигнал стану помилки
  private readonly controlState = toSignal(
    toObservable(this.control).pipe(
      switchMap((ctrl) =>
        ctrl.events.pipe(
          startWith(null),
          map(() => ({
            errors: ctrl.errors,
            show: ctrl.invalid && (ctrl.touched || ctrl.dirty),
          })),
        ),
      ),
    ),
  );

  protected readonly errorMessage = computed(() => {
    const state = this.controlState();
    if (!state?.show) return null;
    return resolveErrorMessage(state.errors, this.customMessages());
  });
}
