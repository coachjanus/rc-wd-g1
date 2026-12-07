// form-error.signal.ts
import { Injector, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { distinctUntilChanged, map, startWith } from 'rxjs';
import { resolveErrorMessage } from './validation-messages';

export function toControlErrorSignal(
  control: AbstractControl,
  customMessages?: Record<string, string>,
  injector?: Injector,
): Signal<string | null> {
  const error$ = control.events.pipe(
    startWith(null), // одразу обчислюємо початковий стан
    map(() => {
      const shouldShow = control.invalid && (control.touched || control.dirty);
      return shouldShow ? resolveErrorMessage(control.errors, customMessages) : null;
    }),
    distinctUntilChanged(), // оновлюємо сигнал лише коли текст помилки реально змінився
  );

  return toSignal(error$, { initialValue: null, injector });
}


export function toFormErrorsSignal<T extends Record<string, AbstractControl>>(
 form: FormGroup<T>,
 injector?: Injector,
): Signal<Partial<Record<keyof T, string>>> {
 const errors$ = form.events.pipe(
   startWith(null),
   map(() => {
     const result: Partial<Record<keyof T, string>> = {};

     for (const key of Object.keys(form.controls) as (keyof T)[]) {
       const ctrl = (form.controls as Record<keyof T, AbstractControl>)[key];
       if (ctrl.invalid && (ctrl.touched || ctrl.dirty)) {
         const msg = resolveErrorMessage(ctrl.errors);
         if (msg) result[key] = msg;
       }
     }

     return result;
   }),
 );

 return toSignal(errors$, { initialValue: {}, injector });
}


export function dateRangeValidator(startKey: string, endKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = group.get(startKey)?.value;
    const end = group.get(endKey)?.value;

    if (!start || !end) return null;

    return new Date(start) > new Date(end)
      ? { invalidDateRange: { startKey, endKey } }
      : null;
  };
}

