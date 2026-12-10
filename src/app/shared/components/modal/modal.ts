import { Component, input, output } from '@angular/core';

/** Boîte de dialogue réutilisable : le contenu est projeté via <ng-content>. */
@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-gray-900/50" (click)="closed.emit()"></div>

      <div
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
        class="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div class="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <h2 class="text-lg font-bold text-gray-900">{{ title() }}</h2>
          <button type="button" (click)="closed.emit()" aria-label="Fermer"
            class="rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-100">✕</button>
        </div>
        <div class="p-6">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class Modal {
  title = input.required<string>();
  closed = output<void>();
}
