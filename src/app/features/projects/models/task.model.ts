export type TaskPriority = 'Haute' | 'Moyenne' | 'Basse';
export type TaskStatus = 'En attente' | 'En cours' | 'Terminé';
export interface TaskStatusChange { projectId: number; taskId: number; status: TaskStatus; }

export interface Task {
  id: number;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId?: number;
  dueDate?: string;
  description?: string;
}
export interface TaskStatusChange {
  projectId: number;
  taskId: number;
  status: TaskStatus;
}