// src/app/shared/directives/highlight.ts
// import { Directive, ElementRef, inject } from '@angular/core';

// @Directive({
//   selector: '[appHighlight]',
// })
// export class Highlight {
//   private el = inject(ElementRef);

//   constructor() {
//     this.el.nativeElement.style.backgroundColor = 'yellow';
//   }
// }
import {Directive, signal} from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '(mouseenter)': 'isHovered.set(true)',
    '(mouseleave)': 'isHovered.set(false)',
    '[style.background-color]': 'isHovered() ? "yellow" : null',
  },
})
export class Highlight {
  protected isHovered = signal(false);
}

