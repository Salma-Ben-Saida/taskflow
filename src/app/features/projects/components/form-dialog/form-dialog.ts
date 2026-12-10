import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { Modal } from '../../../../shared/components/modal/modal';
import { Project } from '../../models/project.model';
import { Task } from '../../models/task.model';
import { ProjectForm, ProjectFormValue } from '../project-form/project-form';
import { TaskForm, TaskFormValue } from '../task-form/task-form';

/**
 * Affiche les formulaires projet / tâche dans une fenêtre modale et gère leur enregistrement.
 * Monté une seule fois dans app.html ; ouvert via FormDialogService.
 */
@Component({
  selector: 'app-form-dialog',
  imports: [Modal, ProjectForm, TaskForm],
  templateUrl: './form-dialog.html',
})
export class FormDialog {
  private readonly dialog = inject(FormDialogService);
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);

  protected readonly saving = signal(false);

  protected readonly projectDialog = computed(() => {
    const c = this.dialog.current();
    return c?.kind === 'project' ? c : null;
  });
  protected readonly taskDialog = computed(() => {
    const c = this.dialog.current();
    return c?.kind === 'task' ? c : null;
  });

  private readonly projectForm = viewChild(ProjectForm);
  private readonly taskForm = viewChild(TaskForm);

  /** Fermeture demandée (✕, clic sur le fond, Échap, Annuler) : confirmation si le formulaire est modifié. */
  protected requestClose(): void {
    if (this.saving()) return;
    const dirty = !!(this.projectForm()?.isDirty() || this.taskForm()?.isDirty());
    if (
      dirty &&
      !confirm('Vous avez des modifications non enregistrées. Voulez-vous vraiment fermer ce formulaire ?')
    ) {
      return;
    }
    this.dialog.close();
  }

  protected saveProject(value: ProjectFormValue, project: Project | null): void {
    this.saving.set(true);
    const request$ = project
      ? this.projectService.updateProject(project.id, value)
      : this.projectService.addProject(value);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: saved => {
        this.notifications.success(`Projet « ${saved.name} » ${project ? 'modifié' : 'ajouté'}.`);
        this.dialog.close();
        this.dialog.saved.next();
      },
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }

  protected saveTask(value: TaskFormValue, projectId: number, task: Task | null): void {
    this.saving.set(true);
    const request$ = task
      ? this.taskService.updateTask(task.id, value)
      : this.taskService.addTask(projectId, value);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: saved => {
        this.notifications.success(`Tâche « ${saved.title} » ${task ? 'modifiée' : 'ajoutée'}.`);
        this.dialog.close();
        this.dialog.saved.next();
      },
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }
}
