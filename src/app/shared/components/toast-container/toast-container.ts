import { Component, inject } from '@angular/core';
import { NotificationService, NotificationType } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div
      class="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
      aria-live="polite">
      @for (n of notifications.notifications(); track n.id) {
        <div
          role="status"
          class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg"
          [class]="styles[n.type]">
          <span aria-hidden="true">{{ icons[n.type] }}</span>
          <p class="flex-1">{{ n.message }}</p>
          <button
            type="button"
            (click)="notifications.dismiss(n.id)"
            aria-label="Fermer la notification"
            class="opacity-60 hover:opacity-100">
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainer {
  protected readonly notifications = inject(NotificationService);

  protected readonly styles: Record<NotificationType, string> = {
    success:
      'border-emerald-200 bg-emerald-50 text-emerald-800',
    error:
      'border-red-200 bg-red-50 text-red-800',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  };

  protected readonly icons: Record<NotificationType, string> = {
    success: '✓',
    error: '⚠',
    info: 'ℹ',
  };
}
