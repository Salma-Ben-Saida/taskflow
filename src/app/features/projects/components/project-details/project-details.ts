import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { ProjectComment } from '../../models/comment.model';
import { Project } from '../../models/project.model';
import { TaskStatusChange } from '../../models/task.model';
import { CommentForm, CommentFormValue } from '../comment-form/comment-form';
import { TaskList } from '../task-list/task-list';

/**
 * Page /projects/:id. Le projet est fourni par `projectResolver` (input `project`) :
 * le composant ne charge rien lui-même. Les formulaires projet / tâche s'ouvrent en pop-up
 * (FormDialogService) ; après un enregistrement, la route est rechargée pour relancer le resolver.
 */
@Component({
  selector: 'app-project-details',
  imports: [
    RouterLink, TaskList, CommentForm,
    DatePipe, CurrencyPipe, PercentPipe,
  ],
  templateUrl: './project-details.html',
})
export class ProjectDetails {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly dialog = inject(FormDialogService);

  /** Projet résolu avant l'affichage de la route (resolve: { project: projectResolver }). */
  readonly project = input.required<Project>();

  protected readonly completedCount = computed(
    () => this.project().tasks.filter(t => t.status === 'Terminé').length,
  );
  protected readonly completionRate = computed(() => {
    const total = this.project().tasks.length;
    return total === 0 ? 0 : this.completedCount() / total;
  });

  /** Commentaires ajoutés pendant la session (non persistés). */
  protected readonly comments = signal<ProjectComment[]>([]);

  constructor() {
    // Les formulaires de tâche s'appuient sur la liste partagée des projets.
    this.projectService.loadProjects();

    // Un formulaire pop-up vient d'enregistrer : relance le resolver pour rafraîchir `project`.
    this.dialog.saved.pipe(takeUntilDestroyed()).subscribe(() => this.reload());
  }

  protected editProject(): void {
    this.dialog.openProject(this.project());
  }

  protected addTask(): void {
    this.dialog.openTask(this.project().id);
  }

  private reload(): void {
    this.router.navigateByUrl(this.router.url, { onSameUrlNavigation: 'reload' });
  }

  protected statusClass(status: Project['status']): string {
    const map: Record<Project['status'], string> = {
      'En attente': 'bg-yellow-100 text-yellow-800',
      'En cours': 'bg-blue-100 text-blue-800',
      'Terminé': 'bg-green-100 text-green-800',
    };
    return map[status];
  }

  protected onTaskStatusChange({ taskId, status }: Pick<TaskStatusChange, 'taskId' | 'status'>): void {
    this.taskService.updateTask(taskId, { status }).subscribe({
      // Relance les resolvers (runGuardsAndResolvers: 'always') pour rafraîchir `project`.
      next: () => this.reload(),
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }

  protected onCommentAdded(value: CommentFormValue): void {
    this.comments.update(list => [{ ...value, date: new Date().toISOString() }, ...list]);
    this.notifications.success('Commentaire ajouté.');
  }
}
