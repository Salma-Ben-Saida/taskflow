import { Injectable, signal } from '@angular/core';

/** Authentification simulée : seul le rôle administrateur est géré. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAdmin = signal(false);

  toggleAdmin(): void {
    this.isAdmin.update(value => !value);
  }
}
