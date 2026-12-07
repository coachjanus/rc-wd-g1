import { Component, model } from '@angular/core';

@Component({
 selector: 'app-counter',
 standalone: true,
 template: `
   <div>
     <p>Поточне значення: {{ count() }}</p>
     <button (click)="increment()">Збільшити (+1)</button>
   </div> 
   `
})
export class AppCounter {
    // Оголошуємо модель (вхідне значення за замовчуванням: 0)
    count = model<number>(0);
  
    increment() {
    // Оновлюємо значення сигналу. Батьківський компонент автоматично дізнається про зміни!
    this.count.update(value => value + 1);
    }
}
