import { Directive, input } from '@angular/core';
import { Task } from '../../features/projects/models/task.model';

@Directive({
  selector: '[appOverdue]',
  standalone: true,
  host: {
    '[class.border-red-500]': 'isOverdue()',
    '[class.ring-1]': 'isOverdue()',
    '[class.ring-red-300]': 'isOverdue()'
  }
})
export class OverdueDirective {

  appOverdue = input.required<Task>();

  isOverdue(): boolean {
    const task = this.appOverdue();

    if (!task.dueDate || task.status === 'Terminé') {
      return false;
    }

    const [year, month, day] = task.dueDate.split('-').map(Number);
    const dueDate = new Date(year, month - 1, day);

    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    return dueDate < today;
  }
}