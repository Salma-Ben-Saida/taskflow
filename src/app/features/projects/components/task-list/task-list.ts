import { Component, input, inject, signal, output } from '@angular/core';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskItem } from '../task-item/task-item';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../users/models/user.model';

@Component({
  selector: 'app-task-list',
  imports: [TaskItem],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {
  private userService = inject(UserService);

  tasks = input.required<Task[]>();
  showAssignee = input<boolean>(false);

  // NEW: event sent to the parent (ProjectCard)
  taskStatusChange = output<{ taskId: number; status: TaskStatus }>();

  users = signal<User[]>([]);

  constructor() {
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });
  }

  getAssigneeName(assigneeId?: number): string | null {
    if (assigneeId === undefined) return null;
    return this.users().find(user => user.id === assigneeId)?.name ?? null;
  }

  // NEW: called when a TaskItem emits
  onStatusChange(taskId: number, status: TaskStatus): void {
    this.taskStatusChange.emit({ taskId, status });
  }
}