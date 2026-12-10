import { Component, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { TaskForm, TaskFormValue } from '../task-form/task-form';

/** Route enfant projects/:id/tasks/new : TaskForm en mode création, sous le détail du projet. */
@Component({
  selector: 'app-task-create',
  imports: [TaskForm],
  templateUrl: './task-create.html',
})
export class TaskCreate {
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Id du projet : hérité de la route parente (paramsInheritanceStrategy: 'always'). */
  readonly id = input.required<string>();

  protected readonly saving = signal(false);
  private readonly form = viewChild(TaskForm);

  constructor() {
    // TaskService s'appuie sur la liste partagée des projets.
    inject(ProjectService).loadProjects();
  }

  protected onSaved(value: TaskFormValue): void {
    this.saving.set(true);
    this.taskService
      .addTask(Number(this.id()), value)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: task => {
          this.form()?.reset();
          this.notifications.success(`Tâche « ${task.title} » ajoutée.`);
          this.backToProject();
        },
        error: err => this.notifications.error(httpErrorMessage(err)),
      });
  }

  protected backToProject(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
