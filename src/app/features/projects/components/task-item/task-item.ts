import { Component, input, output } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Task, TaskStatus } from '../../models/task.model';

import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';

import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [NgClass, DatePipe, RouterLink, TruncatePipe, DeadlinePipe, HighlightDirective, OverdueDirective],
  templateUrl: './task-item.html',
  styleUrl: './task-item.css'
})
export class TaskItem {
  task = input.required<Task>();
  showAssignee = input<boolean>(false);
  assigneeName = input<string | null>(null);

  // NEW: event sent to the parent (TaskList)
  taskStatusChange = output<TaskStatus>();
  /** Id du projet : nécessaire pour le lien « Modifier » (/projects/:id/tasks/:taskId/edit). */
  projectId = input<number | undefined>(undefined);

  // NEW: status cycle
  private readonly nextStatus: Record<TaskStatus, TaskStatus> = {
    'En attente': 'En cours',
    'En cours': 'Terminé',
    'Terminé': 'En attente',
  };

  // NEW: called by the button
  changeStatus(): void {
    this.taskStatusChange.emit(this.nextStatus[this.task().status]);
  }

  statusClass(status: Task['status']): string {
    const map: Record<Task['status'], string> = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      'En cours': 'bg-blue-100 text-blue-800',
      'Terminé': 'bg-green-100 text-green-800'
    };
    return map[status];
  }

  priorityClass(priority: Task['priority']): string {
    const map: Record<Task['priority'], string> = {
      'Haute': 'text-red-600',
      'Moyenne': 'text-orange-500',
      'Basse': 'text-gray-500'
    };
    return map[priority];
  }
}