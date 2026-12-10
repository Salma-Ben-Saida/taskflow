import { Component, input, inject, output } from '@angular/core';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskItem } from '../task-item/task-item';
import { UserService } from '../../../../core/services/user.service';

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
  /** Id du projet des tâches (pour les liens « Modifier »). */
  projectId = input<number | undefined>(undefined);

  // Event sent to the parent (ProjectCard)
  taskStatusChange = output<{ taskId: number; status: TaskStatus }>();

  // Liste partagée : une seule requête HTTP pour tous les TaskList
  users = this.userService.users;

  constructor() {
    this.userService.loadUsers();
  }

  getAssigneeName(assigneeId?: number): string | null {
    if (assigneeId === undefined) return null;
    return this.users().find(user => user.id === assigneeId)?.name ?? null;
  }

  onStatusChange(taskId: number, status: TaskStatus): void {
    this.taskStatusChange.emit({ taskId, status });
  }
}
