
import { Component, input } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';

import { Task } from '../../models/task.model';

import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';

import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [
    NgClass,
    DatePipe,
    TruncatePipe,
    DeadlinePipe,
    HighlightDirective,
    OverdueDirective
  ],
  templateUrl: './task-item.html',
  styleUrl: './task-item.css'
})
export class TaskItem {

  // Required input received from the parent
  task = input.required<Task>();
  showAssignee = input<boolean>(false);

// Name of the assigned user, provided by TaskList
assigneeName = input<string | null>(null);

  // CSS classes according to task status
  statusClass(status: Task['status']): string {
    const map: Record<Task['status'], string> = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      'En cours': 'bg-blue-100 text-blue-800',
      'Terminé': 'bg-green-100 text-green-800'
    };

    return map[status];
  }

  // CSS classes according to task priority
  priorityClass(priority: Task['priority']): string {
    const map: Record<Task['priority'], string> = {
      'Haute': 'text-red-600',
      'Moyenne': 'text-orange-500',
      'Basse': 'text-gray-500'
    };

    return map[priority];
  }
}
