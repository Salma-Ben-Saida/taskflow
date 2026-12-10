import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/** Réserve la zone /admin aux administrateurs : sinon, redirection vers /projects. */
export const adminGuard: CanActivateFn = () => {
  if (inject(AuthService).isAdmin()) return true;

  inject(NotificationService).error('Accès réservé aux administrateurs.');
  return inject(Router).createUrlTree(['/projects']);
};
