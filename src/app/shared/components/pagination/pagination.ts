import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (total() > 0) {
      <nav class="flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Pagination">
        <p class="text-sm text-gray-600">
          Affichage de <span class="font-medium">{{ from() }}</span> à
          <span class="font-medium">{{ to() }}</span> sur
          <span class="font-medium">{{ total() }}</span>
        </p>

        @if (totalPages() > 1) {
          <div class="flex items-center gap-1">
            <button type="button" class="btn-secondary btn-sm"
              [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)">
              ‹ Précédent
            </button>

            @for (p of pages(); track $index) {
              @if (p === 0) {
                <span class="px-2 text-gray-400" aria-hidden="true">…</span>
              } @else {
                <button type="button"
                  class="btn btn-sm min-w-8"
                  [class]="p === page()
                    ? 'bg-indigo-600 text-white'
                    : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'"
                  [attr.aria-current]="p === page() ? 'page' : null"
                  (click)="pageChange.emit(p)">
                  {{ p }}
                </button>
              }
            }

            <button type="button" class="btn-secondary btn-sm"
              [disabled]="page() >= totalPages()" (click)="pageChange.emit(page() + 1)">
              Suivant ›
            </button>
          </div>
        }
      </nav>
    }
  `,
})
export class Pagination {
  page = input.required<number>();
  pageSize = input.required<number>();
  total = input.required<number>();
  pageChange = output<number>();

  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  from = computed(() => (this.total() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1));
  to = computed(() => Math.min(this.page() * this.pageSize(), this.total()));

  /** Numéros de pages à afficher ; 0 représente « … ». */
  pages = computed<number[]>(() => {
    const last = this.totalPages();
    const current = this.page();
    if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
    const set = new Set([1, last, current - 1, current, current + 1].filter(p => p >= 1 && p <= last));
    const sorted = [...set].sort((a, b) => a - b);
    const result: number[] = [];
    sorted.forEach((p, i) => {
      if (i > 0 && p - sorted[i - 1] > 1) result.push(0);
      result.push(p);
    });
    return result;
  });
}
