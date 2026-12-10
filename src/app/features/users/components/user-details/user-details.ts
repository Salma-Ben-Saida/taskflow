import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { startWith, switchMap } from 'rxjs';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

/** Page /users/:id : profil d'un utilisateur et tâches qui lui sont assignées. */
@Component({
  selector: 'app-user-details',
  imports: [RouterLink, EmptyState, InitialsPipe],
  templateUrl: './user-details.html',
})
export class UserDetails {
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);

  /** Paramètre de route :id (withComponentInputBinding). */
  readonly id = input.required<string>();

  /** null = chargement en cours, undefined = utilisateur introuvable. Se met à jour si l'id change. */
  protected readonly user = toSignal(
    toObservable(this.id).pipe(
      switchMap(id => this.userService.getUserById(Number(id)).pipe(startWith(null))),
    ),
    { initialValue: null },
  );

  /** Tâches assignées, regroupées avec leur projet. */
  protected readonly assignments = computed(() => {
    const user = this.user();
    if (!user) return [];
    return this.projectService
      .projects()
      .flatMap(project =>
        project.tasks
          .filter(task => task.assigneeId === user.id)
          .map(task => ({ project, task })),
      );
  });

  constructor() {
    this.projectService.loadProjects();
  }
}
