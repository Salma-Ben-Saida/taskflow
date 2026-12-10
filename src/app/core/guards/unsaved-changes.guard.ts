import { CanDeactivateFn } from '@angular/router';

/** Contrat à implémenter par les pages qui contiennent un formulaire. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/** Demande une confirmation avant de quitter un formulaire modifié. */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = component =>
  !component.hasUnsavedChanges() ||
  confirm('Vous avez des modifications non enregistrées. Voulez-vous vraiment quitter cette page ?');
