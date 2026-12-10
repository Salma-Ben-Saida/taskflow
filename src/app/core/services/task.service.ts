import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { ProjectService } from './project.service';
import { Task } from '../../features/projects/models/task.model';

/**
 * Dans db.json, les tâches sont imbriquées dans chaque projet.
 * Chaque opération sur une tâche est donc un PATCH du tableau `tasks`
 * du projet concerné (via ProjectService, qui met aussi à jour le Signal).
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly projectService = inject(ProjectService);

  addTask(projectId: number, task: Omit<Task, 'id'>): Observable<Task> {
    const project = this.projectService.projects().find(p => p.id === projectId);
    if (!project) return throwError(() => new Error(`Projet ${projectId} introuvable.`));

    const created: Task = { ...task, id: this.nextId() };
    return this.projectService
      .updateProject(projectId, { tasks: [...project.tasks, created] })
      .pipe(map(() => created));
  }

  updateTask(id: number, task: Partial<Task>): Observable<Task> {
    const project = this.projectService.projects().find(p => p.tasks.some(t => t.id === id));
    if (!project) return throwError(() => new Error(`Tâche ${id} introuvable.`));

    const current = project.tasks.find(t => t.id === id)!;
    const updated: Task = { ...current, ...task, id };
    return this.projectService
      .updateProject(project.id, {
        tasks: project.tasks.map(t => (t.id === id ? updated : t)),
      })
      .pipe(map(() => updated));
  }

  private nextId(): number {
    return (
      this.projectService
        .projects()
        .flatMap(p => p.tasks)
        .reduce((max, t) => Math.max(max, t.id), 0) + 1
    );
  }
}
