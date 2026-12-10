import { Component, computed, effect, input, output, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Project, ProjectStatus } from '../../models/project.model';

/** Données validées émises vers le parent. */
export type ProjectFormValue = Omit<Project, 'id' | 'tasks'>;

/** Objet édité par le formulaire (valeurs vides possibles avant validation). */
interface ProjectDraft {
  name: string;
  description: string;
  status: ProjectStatus | '';
  startDate: string;
  budget: number | null;
}

const emptyDraft = (): ProjectDraft => ({
  name: '',
  description: '',
  status: '',
  startDate: '',
  budget: null,
});

@Component({
  selector: 'app-project-form',
  imports: [FormsModule],
  templateUrl: './project-form.html',
})
export class ProjectForm {
  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];

  /** Projet à modifier ; `null` = mode création (formulaire vide). */
  project = input<Project | null>(null);
  /** Requête HTTP en cours : désactive le bouton et affiche un indicateur. */
  saving = input(false);

  saved = output<ProjectFormValue>();
  cancelled = output<void>();

  protected readonly isEdit = computed(() => this.project() !== null);
  private readonly ngForm = viewChild.required<NgForm>('projectForm');

  /** Copie locale : l'objet reçu en entrée n'est jamais modifié directement. */
  protected model: ProjectDraft = emptyDraft();

  constructor() {
    effect(() => {
      const p = this.project();
      this.model = p
        ? {
            name: p.name,
            description: p.description,
            status: p.status,
            startDate: p.startDate,
            budget: p.budget,
          }
        : emptyDraft();
    });
  }

  protected onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    const m = this.model;
    const value: ProjectFormValue = {
      name: m.name.trim(),
      description: m.description.trim(),
      status: m.status as ProjectStatus,
      startDate: m.startDate,
      budget: Number(m.budget),
    };
    console.log('Projet soumis :', value);
    this.saved.emit(value);
  }

  /** Vrai si l'utilisateur a modifié le formulaire (utilisé par unsavedChangesGuard). */
  isDirty(): boolean {
    return !!this.ngForm().dirty;
  }

  /** Réinitialise le formulaire (appelé par le parent après un enregistrement réussi). */
  reset(): void {
    this.ngForm().resetForm();
    this.model = emptyDraft();
  }
}
