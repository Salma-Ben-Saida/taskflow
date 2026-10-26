import { Component, input } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { Task } from '../../models/task.model';
import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';


@Component({
  imports: [NgClass, DatePipe, TruncatePipe, DeadlinePipe, HighlightDirective],
  selector: 'app-task-list',
  styleUrl: './task-list.css',
  templateUrl: './task-list.html',
})
export class TaskList {
  tasks = input.required<Task[]>();

  borderClass(status: Task['status']): string {
    const map: Record<Task['status'], string> = {
      'En attente': 'border-yellow-400',
      'En cours': 'border-blue-500',
      'Terminé': 'border-green-500',
    };
    return map[status];
  }

  priorityClass(priority: Task['priority']): string {
    const map: Record<Task['priority'], string> = {
      'Haute': 'text-red-600',
      'Moyenne': 'text-orange-500',
      'Basse': 'text-gray-500',
    };
    return map[priority];
  }
}
