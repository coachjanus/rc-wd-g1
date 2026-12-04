import { Component } from '@angular/core';
import {FormsModule, NgForm} from '@angular/forms';

@Component({
  selector: 'app-template-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <!-- Шаблонна змінна #userForm="ngForm" дає доступ до екземпляра форми -->
    <form #userForm="ngForm" (ngSubmit)="onSubmit(userForm)">
    <!-- 1. Одностороннє зв'язування (лише реєстрація поля з початковим значенням) -->
    <input type="text" name="username" [ngModel]="defaultName" required />
    <!-- 2. Двостороннє зв'язування (синхронізація зі змінною компонента) -->
    <input type="email" name="email" [(ngModel)]="userEmail" required email />
    <!-- 3. Групування полів у вкладений об'єкт address: { city: '...' } -->
    <div ngModelGroup="address">
    <input type="text" name="city" ngModel placeholder="Місто" />
    </div> 
    <button type="submit" [disabled]="userForm.invalid">Відправити</button>
    </form>
`,
})
export class TemplateForm {
  defaultName: string = 'John Doe';
  userEmail: string = '';

  onSubmit(form: NgForm) {
    console.log('Форма відправлена:', form.value);
  }
}
