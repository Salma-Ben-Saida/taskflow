import { Component, computed, inject, input, output, signal } from '@angular/core';
import {
  CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, UpperCasePipe, SlicePipe,
} from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project } from '../../models/project.model';
import { TaskPriority, TaskStatus, TaskStatusChange } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { FormDialogService } from '../../../../core/services/form-dialog.service';

@Component({
  selector: 'app-project-card',
  imports: [
    RouterLink, TaskList, UpperCasePipe, DatePipe, CurrencyPipe,
    PercentPipe, DecimalPipe, SlicePipe,
  ],
  templateUrl: './project-card.html',
  host: { class: 'block' },
})
export class ProjectCard {
  protected readonly favorites = inject(FavoritesService);
  private readonly dialog = inject(FormDialogService);

  project = input.required<Project>();
  taskStatusChange = output<TaskStatusChange>();
  deleteRequested = output<Project>();

  /** Carte dépliée : affiche la section « Tâches » sous le résumé. */
  expanded = signal(false);
  showAllTasks = signal(false);

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];

  toggleExpanded(): void {
    this.expanded.update(value => !value);
  }

  toggleTasks(): void {
    this.showAllTasks.update(value => !value);
  }

  editProject(): void {
    this.dialog.openProject(this.project());
  }

  addTask(): void {
    this.dialog.openTask(this.project().id);
  }

  // Adds the projectId then forwards upward
  onTaskStatusChange(event: { taskId: number; status: TaskStatus }): void {
    this.taskStatusChange.emit({
      projectId: this.project().id,
      taskId: event.taskId,
      status: event.status,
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

  /** Liseré coloré en haut de la carte, selon le statut. */
  accentClass(status: Project['status']): string {
    const map: Record<Project['status'], string> = {
      'En attente': 'bg-linear-to-r from-amber-300 to-amber-500',
      'En cours': 'bg-linear-to-r from-sky-400 to-indigo-500',
      'Terminé': 'bg-linear-to-r from-emerald-400 to-green-500',
    };
    return map[status];
  }

  priorityDot(priority: TaskPriority): string {
    const map: Record<TaskPriority, string> = {
      Haute: 'bg-red-500',
      Moyenne: 'bg-orange-400',
      Basse: 'bg-slate-400',
    };
    return map[priority];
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
