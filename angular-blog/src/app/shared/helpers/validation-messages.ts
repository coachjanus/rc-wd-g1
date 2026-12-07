// validation-messages.ts
import { ValidationErrors } from '@angular/forms';

export const DEFAULT_ERROR_MESSAGES: Record<string, (err: any) => string> = {
  required: () => "Це поле обов'язкове",
  email: () => 'Введіть коректну електронну адресу',
  minlength: (err) => `Мінімальна довжина — ${err.requiredLength} символів (зараз ${err.actualLength})`,
  maxlength: (err) => `Максимальна довжина — ${err.requiredLength} символів`,
  min: (err) => `Значення має бути не меншим за ${err.min}`,
  max: (err) => `Значення має бути не більшим за ${err.max}`,
  pattern: () => 'Невірний формат даних',
  serverError: (err) => (typeof err === 'string' ? err : 'Помилка перевірки на сервері'),
};
export function resolveErrorMessage(
  errors: ValidationErrors | null,
  customMessages?: Record<string, string>,
): string | null {
  if (!errors) return null;

  const firstKey = Object.keys(errors)[0];
  if (!firstKey) return null;

  if (customMessages?.[firstKey]) {
    return customMessages[firstKey];
  }

  const formatter = DEFAULT_ERROR_MESSAGES[firstKey];
  return formatter ? formatter(errors[firstKey]) : 'Некоректне значення';
}
