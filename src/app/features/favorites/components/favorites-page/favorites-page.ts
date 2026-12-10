import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { ProjectCard } from '../../../projects/components/project-card/project-card';
import { Project } from '../../../projects/models/project.model';
import { TaskStatusChange } from '../../../projects/models/task.model';

/** Page /favorites : projets marqués en favoris (TP 5). */
@Component({
  selector: 'app-favorites-page',
  imports: [ProjectCard, EmptyState, RouterLink],
  templateUrl: './favorites-page.html',
})
export class FavoritesPage {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  private readonly favorites = inject(FavoritesService);

  protected readonly loading = this.projectService.loading;
  protected readonly error = this.projectService.error;

  protected readonly favoriteProjects = computed(() =>
    this.projectService.projects().filter(p => this.favorites.isFavorite(p.id)),
  );

  constructor() {
    this.projectService.loadProjects();
  }

  protected onTaskStatusChange({ taskId, status }: TaskStatusChange): void {
    this.taskService.updateTask(taskId, { status }).subscribe({
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }

  protected onDeleteRequested(project: Project): void {
    if (!confirm(`Supprimer le projet « ${project.name} » et ses tâches ?`)) return;
    this.projectService.deleteProject(project.id).subscribe({
      next: () => this.notifications.success(`Projet « ${project.name} » supprimé.`),
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }
}
