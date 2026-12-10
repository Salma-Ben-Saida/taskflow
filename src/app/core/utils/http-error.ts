import { HttpErrorResponse } from '@angular/common/http';

/** Transforme une erreur HTTP en message lisible pour l'utilisateur. */
export function httpErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Serveur injoignable. Lancez « npm run api » puis réessayez.';
    }
    if (err.status === 404) {
      return 'Ressource introuvable (404).';
    }
    return `Erreur ${err.status} : ${err.statusText || 'la requête a échoué'}.`;
  }
  return err instanceof Error ? err.message : 'Une erreur inattendue est survenue.';
}
