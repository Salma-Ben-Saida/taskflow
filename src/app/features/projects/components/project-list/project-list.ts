import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Project, ProjectStatus } from '../../models/project.model';
import { TaskStatusChange } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { httpErrorMessage } from '../../../../core/utils/http-error';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Modal } from '../../../../shared/components/modal/modal';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { ProjectCard } from '../project-card/project-card';
import { ProjectForm, ProjectFormValue } from '../project-form/project-form';

@Component({
  selector: 'app-project-list',
  imports: [FormsModule, ProjectCard, ProjectForm, Modal, Pagination, EmptyState],
  templateUrl: './project-list.html',
})
export class ProjectList {
  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);
  private readonly favorites = inject(FavoritesService);

  // État partagé : le Signal vit dans ProjectService
  protected readonly projects = this.projectService.projects;
  protected readonly loading = this.projectService.loading;
  protected readonly error = this.projectService.error;

  // ----- Recherche, filtres, pagination -----
  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];
  readonly pageSizes = [3, 6, 9, 12];

  searchTerm = signal('');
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

  // ----- ProjectForm (création / modification) -----
  /** null = fermé ; { project: null } = création ; { project } = modification. */
  protected readonly formState = signal<{ project: Project | null } | null>(null);
  protected readonly saving = signal(false);
  private readonly projectForm = viewChild(ProjectForm);

  constructor() {
    console.log('ProjectList utilise ProjectService ID =', this.projectService.instanceId);
    this.projectService.loadProjects();
  }

  protected setSearch(term: string): void {
    this.searchTerm.set(term);
    this.requestedPage.set(1);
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

  protected retry(): void {
    this.projectService.loadProjects(true);
  }

  protected openCreate(): void {
    this.formState.set({ project: null });
  }

  protected openEdit(project: Project): void {
    this.formState.set({ project });
  }

  protected closeForm(): void {
    if (this.saving()) return;
    this.formState.set(null);
  }

  onProjectSelected(project: Project): void {
    console.log(project);
  }

  /** Reçoit les données validées de ProjectForm (output) et appelle l'API. */
  protected onProjectSaved(value: ProjectFormValue): void {
    const editing = this.formState()?.project ?? null;
    const request$ = editing
      ? this.projectService.updateProject(editing.id, value)
      : this.projectService.addProject(value);

    this.saving.set(true);
    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: project => {
        this.projectForm()?.reset();
        this.formState.set(null);
        this.notifications.success(
          editing ? `Projet « ${project.name} » modifié.` : `Projet « ${project.name} » ajouté.`,
        );
      },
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

  /** Persiste le changement de statut ; le Signal est mis à jour de façon immuable par le service. */
  onTaskStatusChange({ taskId, status }: TaskStatusChange): void {
    this.taskService.updateTask(taskId, { status }).subscribe({
      error: err => this.notifications.error(httpErrorMessage(err)),
    });
  }
}
