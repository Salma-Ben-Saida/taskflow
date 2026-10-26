import { Directive, ElementRef, inject, input } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '(mouseenter)': 'onEnter()',
    '(mouseleave)': 'onLeave()',
  },
})
export class HighlightDirective {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);

  appHighlight = input('#fef08a');          // default color
  private originalColor = '';

  onEnter(): void {
    this.originalColor = this.el.nativeElement.style.backgroundColor;
    this.el.nativeElement.style.backgroundColor = this.appHighlight() || '#fef08a';
  }

  onLeave(): void {
    this.el.nativeElement.style.backgroundColor = this.originalColor;
  }
}