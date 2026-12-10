import { Component, computed, inject, input, output, signal } from '@angular/core';
import {
  CurrencyPipe, DatePipe, DecimalPipe, KeyValuePipe, NgStyle,
  PercentPipe, UpperCasePipe, SlicePipe,
} from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project } from '../../models/project.model';
import { TaskStatus, TaskStatusChange } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { FavoritesService } from '../../../../core/services/favorites.service';

@Component({
  selector: 'app-project-card',
  imports: [
    RouterLink, TaskList, NgStyle, UpperCasePipe, DatePipe, CurrencyPipe,
    PercentPipe, DecimalPipe, KeyValuePipe, SlicePipe
  ],
  templateUrl: './project-card.html',
  host: { class: 'block' },
})
export class ProjectCard {
  protected readonly favorites = inject(FavoritesService);

  project = input.required<Project>();
  taskStatusChange = output<TaskStatusChange>();
  deleteRequested = output<Project>();

  showAllTasks = signal(false);

  toggleTasks(): void {
    this.showAllTasks.update(value => !value);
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
