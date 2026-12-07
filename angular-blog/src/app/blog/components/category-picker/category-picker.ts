// category-picker.component.ts
import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-category-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CategoryPicker),
      multi: true,
    },
  ],
  template: `
    <div class="chips" role="radiogroup" [attr.aria-disabled]="isDisabled()">
      @for (option of options(); track option) {
        <button
          type="button"
          class="chip"
          [class.selected]="value() === option"
          [disabled]="isDisabled()"
          (click)="selectOption(option)"
          (blur)="handleBlur()"
        >
          {{ option }}
        </button>
      }
    </div>
  `,
  styles: `
    /* Хост-елемент отримує класи стану від Angular */
    :host {
      display: block;
      padding: 0.5rem;
      border: 1px solid #d1d5db;
      border-radius: 0.5rem;
      transition: border-color 0.15s;
    }

    /* Підсвічуємо рамку самого кастомного компонента при помилці */
    :host.ng-invalid.ng-touched,
    :host.ng-invalid.ng-dirty {
      border-color: #dc2626;
    }

    :host.ng-disabled {
      opacity: 0.6;
      pointer-events: none;
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .chip {
      padding: 0.375rem 0.75rem;
      border: 1px solid #cbd5e1;
      border-radius: 9999px;
      background: #fff;
      cursor: pointer;
    }

    .chip.selected {
      background: #2563eb;
      color: #fff;
      border-color: #2563eb;
    }
  `,
})
export class CategoryPicker implements ControlValueAccessor {
  options = input.required<string[]>();

  protected readonly value = signal<string | null>(null);
  protected readonly isDisabled = signal(false);

  // Колбеки, які Angular передасть під час ініціалізації
  private onChange: (val: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  // 1. Форма передає нове значення в компонент (напр. при patchValue або reset)
  writeValue(val: string | null): void {
    this.value.set(val);
  }

  // 2. Зберігаємо функцію, яку треба викликати при зміні значення користувачем
  registerOnChange(fn: (val: string | null) => void): void {
    this.onChange = fn;
  }

  // 3. Зберігаємо функцію, яку треба викликати при втраті фокусу (blur)
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // 4. Форма вмикає або вимикає контрол (form.controls.category.disable())
  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  protected selectOption(option: string): void {
    if (this.isDisabled()) return;

    this.value.set(option);
    this.onChange(option); // Переводить контрол у стан dirty та запускає валідатори
    this.onTouched(); // Переводить контрол у стан touched
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
