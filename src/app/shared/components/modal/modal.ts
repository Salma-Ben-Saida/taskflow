import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, output } from '@angular/core';

/** Boîte de dialogue réutilisable : le contenu est projeté via <ng-content>. */
@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div
        class="absolute inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-sm motion-reduce:animate-none"
        (click)="closed.emit()"></div>

      <div
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
        class="relative max-h-[90vh] w-full max-w-2xl animate-modal-in overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 motion-reduce:animate-none">
        <div class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur">
          <h2 class="text-lg font-bold text-slate-900">{{ title() }}</h2>
          <button type="button" (click)="closed.emit()" aria-label="Fermer"
            class="rounded-lg px-2.5 py-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">✕</button>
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

  constructor() {
    // Bloque le défilement de la page derrière la fenêtre.
    const body = inject(DOCUMENT).body;
    body.style.overflow = 'hidden';
    inject(DestroyRef).onDestroy(() => (body.style.overflow = ''));

    // Place le focus sur le premier champ du formulaire à l'ouverture.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => host.querySelector<HTMLElement>('input, select, textarea')?.focus());
  }
}
