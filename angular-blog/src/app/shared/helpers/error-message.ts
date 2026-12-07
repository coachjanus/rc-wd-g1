import { AbstractControl } from '@angular/forms';
export function getControlErrorMessage(control: AbstractControl | null): string | null {
    if (!control || !control.errors || (!control.touched && !control.dirty)) {
        return null;
    }
    if (control.hasError('required')) {
        return "Це поле обов'язкове";
    }
    if (control.hasError('email')) {
        return 'Некоректний формат email';
    }
    if (control.hasError('minlength')) {
        const err = control.getError('minlength');
        return `Мінімальна довжина — ${err.requiredLength} символів`;
    }
    if (control.hasError('maxlength')) {
        const err = control.getError('maxlength');
        return `Максимальна довжина — ${err.requiredLength} символів`;
    }
    if (control.hasError('pattern')) {
        return 'Значення не відповідає потрібному формату';
    }
    if (control.hasError('serverError')) {
        return control.getError('serverError');
    }
    return 'Некоректне значення';
}