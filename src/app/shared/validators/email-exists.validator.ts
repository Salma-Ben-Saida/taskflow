import { inject } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';
import { UserService } from '../../core/services/user.service';

/**
 * Validateur asynchrone : l'adresse e-mail doit appartenir à un utilisateur existant.
 * À appeler dans un contexte d'injection (initialiseur de champ d'un composant).
 * Le `timer` fait office de debounce : `switchMap` annule la requête précédente.
 */
export function emailExistsValidator(debounceMs = 300): AsyncValidatorFn {
  const userService = inject(UserService);

  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = (control.value as string | null)?.trim();
    if (!value) return of(null); // laissé à `required`

    return timer(debounceMs).pipe(
      switchMap(() => userService.emailExists(value)),
      map(exists => (exists ? null : { emailNotFound: true })),
      catchError(() => of(null)), // API injoignable : on ne bloque pas la saisie
    );
  };
}
