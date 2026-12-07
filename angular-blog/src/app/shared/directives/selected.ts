// src/app/shared/directives/selected.ts
import {Directive, ElementRef, inject, input} from '@angular/core';

@Directive({
  selector: '[appSelected]',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
  },
})
export class Selected {

  private el = inject(ElementRef);

  defaultColor = input('');

  appSelected = input('');

  onMouseEnter() {
    this.highlight(this.appSelected() || this.defaultColor() || 'red');
  }

  onMouseLeave() {
    this.highlight('');
  }

  private highlight(color: string) {
    this.el.nativeElement.style.backgroundColor = color;
  }
}

