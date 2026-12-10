import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterOutlet,
} from '@angular/router';
import { FormDialog } from './features/projects/components/form-dialog/form-dialog';
import { AppHeader } from './shared/components/app-header/app-header';
import { ToastContainer } from './shared/components/toast-container/toast-container';

@Component({
  selector: 'app-root',
  imports: [AppHeader, RouterOutlet, ToastContainer, FormDialog],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);

  /** Vrai entre NavigationStart et la fin (ou l'abandon) de la navigation. */
  protected readonly navigating = signal(false);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationStart) {
        this.navigating.set(true);
      } else if (event instanceof NavigationEnd) {
        this.navigating.set(false);
        console.log('Navigation réussie :', event.urlAfterRedirects);
      } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.navigating.set(false);
      }
    });
  }
}
