import { Component, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { HasUnsavedChanges } from '../../../../core/guards/unsaved-changes.guard';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { ProjectForm, ProjectFormValue } from '../project-form/project-form';

/** Page /projects/new : ProjectForm en mode création. */
@Component({
  selector: 'app-project-create',
  imports: [ProjectForm],
  templateUrl: './project-create.html',
})
export class ProjectCreate implements HasUnsavedChanges {
  private readonly projectService = inject(ProjectService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly saving = signal(false);
  private readonly form = viewChild(ProjectForm);
  /** Évite la demande de confirmation après un enregistrement réussi. */
  private done = false;

  constructor() {
    // L'id du nouveau projet est calculé à partir de la liste partagée.
    this.projectService.loadProjects();
  }

  hasUnsavedChanges(): boolean {
    return !this.done && !!this.form()?.isDirty();
  }

  protected onSaved(value: ProjectFormValue): void {
    this.saving.set(true);
    this.projectService
      .addProject(value)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: project => {
          this.done = true;
          this.form()?.reset();
          this.notifications.success(`Projet « ${project.name} » ajouté.`);
          this.router.navigate(['/projects']);
        },
        error: err => this.notifications.error(httpErrorMessage(err)),
      });
  }

  protected onCancelled(): void {
    this.router.navigate(['/projects']);
  }
}
