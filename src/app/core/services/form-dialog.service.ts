import { Injectable, inject, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';
import { Task } from '../../features/projects/models/task.model';
import { ProjectService } from './project.service';

/** Formulaire actuellement affiché en fenêtre modale (`null` = aucun). */
export type FormDialogState =
  | { kind: 'project'; project: Project | null }
  | { kind: 'task'; projectId: number; task: Task | null };

/**
 * Point d'entrée unique pour ouvrir les formulaires projet / tâche en pop-up.
 * Le composant <app-form-dialog /> (monté une seule fois dans app.html) les affiche.
 */
@Injectable({ providedIn: 'root' })
export class FormDialogService {
  private readonly projectService = inject(ProjectService);

  readonly current = signal<FormDialogState | null>(null);

  /** Émis après chaque enregistrement réussi (ex. la page de détail s'en sert pour se rafraîchir). */
  readonly saved = new Subject<void>();

  /** Création (sans argument) ou modification d'un projet. */
  openProject(project: Project | null = null): void {
    // Les ids sont calculés à partir de la liste partagée : elle doit être chargée.
    this.projectService.loadProjects();
    this.current.set({ kind: 'project', project });
  }

  /** Création (sans `task`) ou modification d'une tâche du projet `projectId`. */
  openTask(projectId: number, task: Task | null = null): void {
    this.projectService.loadProjects();
    this.current.set({ kind: 'task', projectId, task });
  }

  close(): void {
    this.current.set(null);
  }
}
