import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'highlightSearch',
  standalone: true
})
export class HighlightSearchPipe implements PipeTransform {
  private sanitizer = inject(DomSanitizer);

  transform(text: string, searchQuery?: string): SafeHtml | string {
    if (!searchQuery?.trim() || !text) {
      return text;
    }

    // Екрануємо спецсимволи RegExp, щоб уникнути помилок при введенні дужок чи знаків питання
    const escapedQuery = searchQuery.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');

    const highlighted = text.replace(
      regex,
      '<mark style="background-color: #fef08a; padding: 0 2px; border-radius: 2px;">$1</mark>'
    );

    return this.sanitizer.bypassSecurityTrustHtml(highlighted);
  }
}
