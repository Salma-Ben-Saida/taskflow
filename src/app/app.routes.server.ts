import { RenderMode, ServerRoute } from '@angular/ssr';

// Les données viennent de json-server (http://localhost:3000) : on évite le
// pré-rendu au build, qui échouerait si l'API n'est pas démarrée.
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
