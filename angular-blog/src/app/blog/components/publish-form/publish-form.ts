import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { startWith } from 'rxjs';

import { FieldError } from '../field-error/field-error';

@Component({
  selector: 'app-publish-form',
  imports: [ReactiveFormsModule, FieldError],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <label>
        <input type="checkbox" formControlName="isScheduled" />
        Запланувати публікацію
      </label>

      <div class="field">
        <label for="publishDate">Дата публікації</label>
        <input id="publishDate" type="datetime-local" formControlName="publishDate" />
        <app-field-error [control]="form.controls.publishDate" />
      </div>

      <button type="submit">Зберегти</button>
    </form>
  `,
})
export class PublishForm {
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    isScheduled: [false],
    publishDate: [''],
  });

  // Відстежуємо зміну чекбокса як сигнал
  private readonly isScheduled = toSignal(
    this.form.controls.isScheduled.valueChanges.pipe(
      startWith(this.form.controls.isScheduled.getRawValue()),
    ),
    { requireSync: true },
  );

  constructor() {
    effect(() => {
      const dateCtrl = this.form.controls.publishDate;

      if (this.isScheduled()) {
        dateCtrl.setValidators([Validators.required]);
      } else {
        dateCtrl.clearValidators();
        // За потреби можна скинути значення або стан touched:
        // dateCtrl.reset('');
      }

      // Перераховуємо валідність; control.events автоматично оновить <app-field-error>
      dateCtrl.updateValueAndValidity();
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    console.log(this.form.getRawValue());
  }
}
