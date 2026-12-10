import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { FavoritesPage } from './features/favorites/components/favorites-page/favorites-page';
import { ProjectDetails } from './features/projects/components/project-details/project-details';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { projectResolver } from './features/projects/resolvers/project.resolver';
import { UserDetails } from './features/users/components/user-details/user-details';
import { UserList } from './features/users/components/user-list/user-list';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'projects' },

  { path: 'projects', component: ProjectList },
  // Les formulaires projet / tâche s'ouvrent en pop-up (FormDialogService) : plus de pages dédiées.
  // Anciennes URL conservées : /projects/new ne doit pas être pris pour un :id.
  { path: 'projects/new', redirectTo: 'projects' },
  {
    path: 'projects/:id',
    component: ProjectDetails,
    // Le projet est chargé avant l'affichage, puis rechargé après chaque enregistrement
    // depuis un formulaire pop-up (voir ProjectDetails) pour afficher les changements.
    resolve: { project: projectResolver },
    runGuardsAndResolvers: 'always',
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
