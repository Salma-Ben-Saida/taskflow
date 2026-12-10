import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import {
  CurrencyPipe, DatePipe, DecimalPipe, KeyValuePipe, NgStyle,
  PercentPipe, UpperCasePipe, SlicePipe,
} from '@angular/common';
import { finalize } from 'rxjs';
import { Project } from '../../models/project.model';
import { Task, TaskStatus, TaskStatusChange } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { TaskForm, TaskFormValue } from '../task-form/task-form';
import { Modal } from '../../../../shared/components/modal/modal';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { TaskService } from '../../../../core/services/task.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';

@Component({
  selector: 'app-project-card',
  imports: [
    TaskList, TaskForm, Modal, NgStyle, UpperCasePipe, DatePipe, CurrencyPipe,
    PercentPipe, DecimalPipe, KeyValuePipe, SlicePipe
  ],
  templateUrl: './project-card.html',
  host: { class: 'block' },
})
export class ProjectCard {
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  protected readonly favorites = inject(FavoritesService);

  project = input.required<Project>();
  projectSelected = output<Project>();
  taskStatusChange = output<TaskStatusChange>();
  editRequested = output<Project>();
  deleteRequested = output<Project>();

  showAllTasks = signal(false);

  // ----- TaskForm (création / modification d'une tâche) -----
  protected readonly taskFormOpen = signal(false);
  protected readonly editingTask = signal<Task | null>(null);
  protected readonly savingTask = signal(false);
  private readonly taskForm = viewChild(TaskForm);

  toggleTasks(): void {
    this.showAllTasks.update(value => !value);
  }

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  // Adds the projectId then forwards upward
  onTaskStatusChange(event: { taskId: number; status: TaskStatus }): void {
    this.taskStatusChange.emit({
      projectId: this.project().id,
      taskId: event.taskId,
      status: event.status,
    });
  }

  protected openAddTask(): void {
    this.editingTask.set(null);
    this.taskFormOpen.set(true);
  }

  protected openEditTask(task: Task): void {
    this.editingTask.set(task);
    this.taskFormOpen.set(true);
  }

  protected closeTaskForm(): void {
    if (this.savingTask()) return;
    this.taskFormOpen.set(false);
    this.editingTask.set(null);
  }

  /** Reçoit la tâche validée émise par TaskForm et l'enregistre via HTTP. */
  protected onTaskSaved(value: TaskFormValue): void {
    const editing = this.editingTask();
    const request$ = editing
      ? this.taskService.updateTask(editing.id, value)
      : this.taskService.addTask(this.project().id, value);

    this.savingTask.set(true);
    request$.pipe(finalize(() => this.savingTask.set(false))).subscribe({
      next: task => {
        this.taskForm()?.reset();
        this.taskFormOpen.set(false);
        this.editingTask.set(null);
        this.showAllTasks.set(true);
        this.notifications.success(
          editing ? `Tâche « ${task.title} » modifiée.` : `Tâche « ${task.title} » ajoutée.`,
        );
      },
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }

  statusClass(status: Project['status']): string {
    const map: Record<Project['status'], string> = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      'En cours': 'bg-blue-100 text-blue-800',
      'Terminé': 'bg-green-100 text-green-800',
    };
    return map[status];
  }

  completedCount = computed(
    () => this.project().tasks.filter(t => t.status === 'Terminé').length
  );

  completionRate = computed(() => {
    const total = this.project().tasks.length;
    return total === 0 ? 0 : this.completedCount() / total;
  });

  averageCost = computed(() => {
    const p = this.project();
    return p.tasks.length > 0 ? p.budget / p.tasks.length : 0;
  });

  priorityCounts = computed(() => {
    const counts: Record<string, number> = { Basse: 0, Haute: 0, Moyenne: 0 };
    for (const t of this.project().tasks) counts[t.priority]++;
    return counts;
  });

  get barColor(): string {
    const pct = this.completionRate() * 100;
    if (pct < 34) return '#ef4444';
    if (pct <= 66) return '#f59e0b';
    return '#22c55e';
  }
}
