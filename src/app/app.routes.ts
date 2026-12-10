import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { FavoritesPage } from './features/favorites/components/favorites-page/favorites-page';
import { ProjectCreate } from './features/projects/components/project-create/project-create';
import { ProjectDetails } from './features/projects/components/project-details/project-details';
import { ProjectEdit } from './features/projects/components/project-edit/project-edit';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { TaskCreate } from './features/projects/components/task-create/task-create';
import { TaskEdit } from './features/projects/components/task-edit/task-edit';
import { projectResolver } from './features/projects/resolvers/project.resolver';
import { UserDetails } from './features/users/components/user-details/user-details';
import { UserList } from './features/users/components/user-list/user-list';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'projects' },

  { path: 'projects', component: ProjectList },
  // `projects/new` doit être déclaré AVANT `projects/:id`, sinon « new » serait pris pour un id.
  { path: 'projects/new', component: ProjectCreate, canDeactivate: [unsavedChangesGuard] },
  { path: 'projects/:id/edit', component: ProjectEdit, canDeactivate: [unsavedChangesGuard] },
  {
    path: 'projects/:id',
    component: ProjectDetails,
    // Le projet est chargé avant l'affichage, puis rechargé à chaque navigation
    // (ex. retour d'un formulaire de tâche) pour afficher les nouvelles tâches.
    resolve: { project: projectResolver },
    runGuardsAndResolvers: 'always',
    children: [
      { path: 'tasks/new', component: TaskCreate },
      { path: 'tasks/:taskId/edit', component: TaskEdit },
    ],
  },

  { path: 'users', component: UserList },
  { path: 'users/:id', component: UserDetails },

  { path: 'favorites', component: FavoritesPage },

  // Lazy loading : le code d'administration n'est téléchargé qu'à la première visite de /admin.
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES),
  },

  // Doit rester en dernière position.
  { path: '**', component: NotFound },
];
