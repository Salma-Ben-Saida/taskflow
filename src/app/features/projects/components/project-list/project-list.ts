import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Project, ProjectStatus } from '../../models/project.model';
import { TaskStatusChange } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-project-list',
  imports: [FormsModule, ProjectCard, Pagination, EmptyState],
  templateUrl: './project-list.html',
})
export class ProjectList {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  private readonly favorites = inject(FavoritesService);
  private readonly dialog = inject(FormDialogService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Query param ?q= (withComponentInputBinding) : la recherche survit au rechargement. */
  readonly q = input<string | undefined>(undefined);

  // État partagé : le Signal vit dans ProjectService
  protected readonly projects = this.projectService.projects;
  protected readonly loading = this.projectService.loading;
  protected readonly error = this.projectService.error;

  // ----- Recherche, filtres, pagination -----
  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];
  readonly pageSizes = [3, 6, 9, 12];

  /** Terme saisi : initialisé et resynchronisé depuis l'URL, mais modifiable immédiatement. */
  searchTerm = linkedSignal(() => this.q() ?? '');
  statusFilter = signal<ProjectStatus | 'all'>('all');
  favoritesOnly = signal(false);
  pageSize = signal(6);
  private readonly requestedPage = signal(1);

  filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    const onlyFavorites = this.favoritesOnly();
    return this.projects().filter(
      p =>
        p.name.toLowerCase().includes(term) &&
        (status === 'all' || p.status === status) &&
        (!onlyFavorites || this.favorites.isFavorite(p.id)),
    );
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredProjects().length / this.pageSize())));
  /** Page courante, toujours ramenée dans les bornes (ex. après une suppression). */
  page = computed(() => Math.min(this.requestedPage(), this.totalPages()));

  pagedProjects = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredProjects().slice(start, start + this.pageSize());
  });

  constructor() {
    console.log('ProjectList utilise ProjectService ID =', this.projectService.instanceId);
    this.projectService.loadProjects();
  }

  protected setSearch(term: string): void {
    this.searchTerm.set(term);
    this.requestedPage.set(1);
    // Reflète la recherche dans l'URL (/projects?q=site) sans empiler l'historique.
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: term.trim() || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected setStatus(status: ProjectStatus | 'all'): void {
    this.statusFilter.set(status);
    this.requestedPage.set(1);
  }

  protected toggleFavorites(): void {
    this.favoritesOnly.update(v => !v);
    this.requestedPage.set(1);
  }

  protected setPageSize(size: number): void {
    this.pageSize.set(Number(size));
    this.requestedPage.set(1);
  }

  protected goToPage(page: number): void {
    this.requestedPage.set(page);
  }

  /** Ouvre le formulaire de création de projet en pop-up. */
  protected openCreateDialog(): void {
    this.dialog.openProject();
  }

  protected retry(): void {
    this.projectService.loadProjects(true);
  }

  protected onDeleteRequested(project: Project): void {
    if (!confirm(`Supprimer le projet « ${project.name} » et ses tâches ?`)) return;
    this.projectService.deleteProject(project.id).subscribe({
      next: () => this.notifications.success(`Projet « ${project.name} » supprimé.`),
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }

  /** Persiste le changement de statut ; le Signal est mis à jour de façon immuable par le service. */
  onTaskStatusChange({ taskId, status }: TaskStatusChange): void {
    this.taskService.updateTask(taskId, { status }).subscribe({
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }
}
