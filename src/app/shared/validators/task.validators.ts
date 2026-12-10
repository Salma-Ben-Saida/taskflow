import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Date locale du jour au format yyyy-MM-dd. */
export function todayIso(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mm}-${dd}`;
}

/** Le texte ne doit pas être constitué uniquement d'espaces. */
export function notBlank(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.length === 0) return null; // laissé à `required`
    return value.trim().length === 0 ? { blank: true } : null;
  };
}

/**
 * La date d'échéance doit être >= à aujourd'hui.
 * - `unchangedValue` : valeur d'origine en mode édition (une échéance déjà dépassée
 *   reste acceptée tant qu'on ne la modifie pas).
 * - Une tâche « Terminé » peut avoir une échéance passée.
 */
export function dueDateNotPast(unchangedValue: () => string | null = () => null): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string | null;
    if (!value || value === unchangedValue()) return null;
    if (control.parent?.get('status')?.value === 'Terminé') return null;
    return value < todayIso() ? { pastDate: { min: todayIso(), actual: value } } : null;
  };
}

/** Validation de groupe : une tâche « Terminé » doit avoir une date d'échéance. */
export function doneRequiresDueDate(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const status = group.get('status')?.value;
    const dueDate = group.get('dueDate')?.value;
    return status === 'Terminé' && !dueDate ? { doneNeedsDueDate: true } : null;
  };
}
