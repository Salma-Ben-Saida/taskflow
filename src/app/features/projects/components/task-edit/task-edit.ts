import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { TaskForm, TaskFormValue } from '../task-form/task-form';

/** Route enfant projects/:id/tasks/:taskId/edit : TaskForm en mode modification. */
@Component({
  selector: 'app-task-edit',
  imports: [TaskForm],
  templateUrl: './task-edit.html',
})
export class TaskEdit {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Id du projet (hérité du parent) et id de la tâche. */
  readonly id = input.required<string>();
  readonly taskId = input.required<string>();

  protected readonly loading = this.projectService.loading;

  protected readonly task = computed(() =>
    this.projectService
      .projects()
      .find(p => p.id === Number(this.id()))
      ?.tasks.find(t => t.id === Number(this.taskId())),
  );

  protected readonly saving = signal(false);
  private readonly form = viewChild(TaskForm);

  constructor() {
    this.projectService.loadProjects();
  }

  protected onSaved(value: TaskFormValue): void {
    this.saving.set(true);
    this.taskService
      .updateTask(Number(this.taskId()), value)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: task => {
          this.form()?.reset();
          this.notifications.success(`Tâche « ${task.title} » modifiée.`);
          this.backToProject();
        },
        error: err => this.notifications.error(httpErrorMessage(err)),
      });
  }

  protected backToProject(): void {
    this.router.navigate(['/projects', this.id()]);
  }
}
