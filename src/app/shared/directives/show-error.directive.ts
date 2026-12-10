import { AfterViewInit, DestroyRef, Directive, ElementRef, Renderer2, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NgControl, ValidationErrors } from '@angular/forms';

type ErrorMessages = Record<string, string | ((error: any) => string)>;

const DEFAULT_MESSAGES: ErrorMessages = {
  required: 'Ce champ est obligatoire.',
  email: 'Adresse e-mail invalide.',
  emailNotFound: 'Aucun utilisateur ne possède cette adresse e-mail.',
  minlength: e => `Minimum ${e.requiredLength} caractères (${e.actualLength} saisis).`,
  maxlength: e => `Maximum ${e.requiredLength} caractères.`,
};

/**
 * Affiche sous un champ de formulaire (reactive forms) le premier message d'erreur
 * dès que le champ est invalide ET touché/modifié, et ajoute les classes `is-invalid` / `is-valid`.
 *
 * Usage : `<input formControlName="email" appShowError />`
 * Messages personnalisés (facultatif) : `[appShowError]="{ required: 'Obligatoire' }"`.
 */
@Directive({ selector: '[appShowError]' })
export class ShowErrorDirective implements AfterViewInit {
  private readonly ngControl = inject(NgControl, { self: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  /** Messages personnalisés, prioritaires sur les messages par défaut. */
  appShowError = input<ErrorMessages | '' | null>(null);

  private errorElement: HTMLElement | null = null;

  ngAfterViewInit(): void {
    const control = this.ngControl.control;
    if (!control) return;

    // `events` émet à chaque changement de valeur, de statut (y compris fin d'une
    // validation asynchrone) et d'état touched/pristine.
    control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.render(control));
    this.render(control);
  }

  private render(control: AbstractControl): void {
    const interacted = control.touched || control.dirty;
    const invalid = control.invalid && interacted;
    const valid = control.valid && interacted;
    const el = this.host.nativeElement;

    this.toggleClass(el, 'is-invalid', invalid);
    this.toggleClass(el, 'is-valid', valid);
    this.renderer.setAttribute(el, 'aria-invalid', String(invalid));

    const message = invalid ? this.messageFor(control.errors) : null;
    if (message) {
      this.ensureErrorElement().textContent = message;
    } else if (this.errorElement) {
      this.renderer.removeChild(this.errorElement.parentNode, this.errorElement);
      this.errorElement = null;
    }
  }

  private messageFor(errors: ValidationErrors | null): string | null {
    if (!errors) return null;
    const custom = this.appShowError();
    const messages = { ...DEFAULT_MESSAGES, ...(custom || {}) };

    const key = Object.keys(errors)[0];
    const entry = messages[key];
    if (typeof entry === 'function') return entry(errors[key]);
    return entry ?? 'Valeur invalide.';
  }

  private ensureErrorElement(): HTMLElement {
    if (!this.errorElement) {
      const el = this.renderer.createElement('p') as HTMLElement;
      this.renderer.addClass(el, 'field-error');
      this.renderer.setAttribute(el, 'role', 'alert');
      const host = this.host.nativeElement;
      this.renderer.insertBefore(host.parentNode, el, host.nextSibling);
      this.errorElement = el;
    }
    return this.errorElement;
  }

  private toggleClass(el: HTMLElement, name: string, on: boolean): void {
    if (on) this.renderer.addClass(el, name);
    else this.renderer.removeClass(el, name);
  }
}
