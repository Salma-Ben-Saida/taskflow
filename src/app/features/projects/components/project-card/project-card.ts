import { Component, computed, input, output } from '@angular/core';
import {
  CurrencyPipe, DatePipe, DecimalPipe, KeyValuePipe, NgStyle,
  PercentPipe, SlicePipe, UpperCasePipe,
} from '@angular/common';
import { Project } from '../../models/project.model';
import { TaskList } from '../task-list/task-list';

@Component({
  selector: 'app-project-card',
  imports: [
    TaskList, NgStyle, UpperCasePipe, DatePipe, CurrencyPipe,
    PercentPipe, DecimalPipe, SlicePipe, KeyValuePipe,
  ],
  templateUrl: './project-card.html',
  host: { class: 'block' },
})
export class ProjectCard {
  project = input.required<Project>();
  projectSelected = output<Project>();

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  statusClass(status: Project['status']): string {
    const map: Record<Project['status'], string> = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      'En cours': 'bg-blue-100 text-blue-800',
      'Terminé': 'bg-green-100 text-green-800',
    };
    return map[status];
  }
  completionRate = computed(() => {
    const tasks = this.project().tasks;
    if (tasks.length === 0) return 0;
    return tasks.filter(t => t.status === 'Terminé').length / tasks.length;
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