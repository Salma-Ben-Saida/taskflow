import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../models/project.model';

/**
 * Charge le projet avant l'affichage de /projects/:id.
 * Si le projet n'existe pas, redirige vers la page 404 (sans polluer l'historique).
 */
export const projectResolver: ResolveFn<Project> = route => {
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));

  return inject(ProjectService)
    .getProjectById(id)
    .pipe(
      map(project =>
        project ?? new RedirectCommand(router.parseUrl('/404'), { replaceUrl: true }),
      ),
    );
};
