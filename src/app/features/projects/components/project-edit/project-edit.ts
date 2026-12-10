import { Component, inject, input, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize, startWith, switchMap } from 'rxjs';
import { HasUnsavedChanges } from '../../../../core/guards/unsaved-changes.guard';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { ProjectForm, ProjectFormValue } from '../project-form/project-form';

/** Page /projects/:id/edit : ProjectForm en mode modification. */
@Component({
  selector: 'app-project-edit',
  imports: [ProjectForm, EmptyState, RouterLink],
  templateUrl: './project-edit.html',
})
export class ProjectEdit implements HasUnsavedChanges {
  private readonly projectService = inject(ProjectService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Paramètre de route :id (withComponentInputBinding). */
  readonly id = input.required<string>();

  /** null = chargement en cours, undefined = projet introuvable. */
  protected readonly project = toSignal(
    toObservable(this.id).pipe(
      switchMap(id => this.projectService.getProjectById(Number(id)).pipe(startWith(null))),
    ),
    { initialValue: null },
  );

  protected readonly saving = signal(false);
  private readonly form = viewChild(ProjectForm);
  private done = false;

  hasUnsavedChanges(): boolean {
    return !this.done && !!this.form()?.isDirty();
  }

  protected onSaved(value: ProjectFormValue): void {
    const project = this.project();
    if (!project) return;

    this.saving.set(true);
    this.projectService
      .updateProject(project.id, value)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: updated => {
          this.done = true;
          this.form()?.reset();
          this.notifications.success(`Projet « ${updated.name} » modifié.`);
          this.router.navigate(['/projects', project.id]);
        },
        error: err => this.notifications.error(httpErrorMessage(err)),
      });
  }

  protected onCancelled(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
