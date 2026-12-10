import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { ProjectCreate } from './features/projects/components/project-create/project-create';
import { Project } from './features/projects/models/project.model';

const PROJECT: Project = {
  id: 1, name: 'Refonte', description: 'Description du projet', status: 'En cours',
  tasks: [{ id: 1, title: 'Maquettes', priority: 'Haute', status: 'En attente', dueDate: '2099-01-01' }],
  startDate: '2026-10-01', budget: 1000,
};

describe('app routes', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          routes,
          withComponentInputBinding(),
          withRouterConfig({ paramsInheritanceStrategy: 'always' }),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
    spyOn_console();
  });

  afterEach(() => http.match(() => true)); // ignore les requêtes de chargement restantes

  function spyOn_console(): void {
    // évite le bruit des console.log de services dans la sortie de test
    console.log = () => {};
  }

  /** Sert les requêtes GET /projects et /users émises par les composants. */
  function flushLists(): void {
    for (const req of http.match(r => r.method === 'GET' && /\/(projects|users)(\?.*)?$/.test(r.url))) {
      req.flush(req.request.url.endsWith('/projects') ? [PROJECT] : []);
    }
  }

  /** Lance une navigation puis répond à la requête GET /projects/:id du resolver. */
  async function navigateResolving(url: string, id: number, project: Project | null): Promise<void> {
    const nav = harness.navigateByUrl(url);
    const req = await vi.waitFor(() => http.expectOne(r => r.url.endsWith(`/projects/${id}`)));
    if (project) req.flush(project);
    else req.flush('', { status: 404, statusText: 'Not Found' });
    await nav;
    flushLists();
    await harness.fixture.whenStable();
  }

  it('redirects / to /projects', async () => {
    await harness.navigateByUrl('/');
    flushLists();
    expect(TestBed.inject(Location).path()).toBe('/projects');
  });

  it('shows the 404 page for an unknown URL', async () => {
    await harness.navigateByUrl('/nimporte-quoi');
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Page introuvable');
  });

  it('resolves the project before displaying /projects/:id', async () => {
    await navigateResolving('/projects/1', 1, PROJECT);
    expect(router.url).toBe('/projects/1');
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Refonte');
  });

  it('redirects to the 404 page when the project does not exist', async () => {
    await navigateResolving('/projects/999', 999, null);
    expect(router.url).toBe('/404');
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Page introuvable');
  });

  it('displays the task form under the project detail (child route, inherited :id)', async () => {
    await navigateResolving('/projects/1/tasks/new', 1, PROJECT);
    const el = harness.routeNativeElement as HTMLElement; // <app-project-details>
    expect(el.querySelector('app-task-create app-task-form')).toBeTruthy();
  });

  it('does not match projects/new as an :id', async () => {
    await harness.navigateByUrl('/projects/new');
    flushLists();
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(ProjectCreate);
  });

  it('re-runs the resolver when coming back from a task form (runGuardsAndResolvers: always)', async () => {
    await navigateResolving('/projects/1/tasks/new', 1, PROJECT);

    const withNewTask: Project = {
      ...PROJECT,
      tasks: [...PROJECT.tasks, { id: 2, title: 'Nouvelle', priority: 'Basse', status: 'En attente' }],
    };
    await navigateResolving('/projects/1', 1, withNewTask);
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Nouvelle');
  });

  it('binds the ?q= query param to the search of ProjectList', async () => {
    await harness.navigateByUrl('/projects?q=site');
    flushLists();
    const list = harness.routeDebugElement?.componentInstance as ProjectList;
    expect(list.searchTerm()).toBe('site');
  });

  it('blocks /admin for non-admins and redirects to /projects', async () => {
    await harness.navigateByUrl('/admin');
    flushLists();
    expect(router.url).toBe('/projects');
  });

  it('lazy-loads /admin for administrators', async () => {
    TestBed.inject(AuthService).isAdmin.set(true);
    await harness.navigateByUrl('/admin');
    flushLists();
    expect(router.url).toBe('/admin');
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Administration');
  });
});
