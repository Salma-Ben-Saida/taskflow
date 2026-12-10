import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap, throwError } from 'rxjs';
import { API_URL } from '../api.config';
import { httpErrorMessage } from '../utils/http-error';
import { Project } from '../../features/projects/models/project.model';

/** Données nécessaires pour créer un projet (l'id est généré par le service). */
export type NewProject = Omit<Project, 'id' | 'tasks'> & Partial<Pick<Project, 'tasks'>>;

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/projects`;

  // Identifiant unique de cette instance
  readonly instanceId = Math.random().toString(36).substring(2, 9);

  /** État partagé : tous les composants lisent ce Signal. */
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private loaded = false;

  constructor() {
    console.log('ProjectService créé. ID =', this.instanceId);
  }

  /** GET /projects : met à jour le Signal et les indicateurs de chargement. */
  getProjects(): Observable<Project[]> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<Project[]>(this.url).pipe(
      tap(projects => this.projects.set(projects)),
      catchError(err => {
        this.error.set(httpErrorMessage(err));
        return throwError(() => err);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  /** Charge les projets une seule fois (appelable depuis plusieurs composants). */
  loadProjects(force = false): void {
    if (this.loaded && !force) return;
    this.loaded = true;
    this.getProjects().subscribe({ error: () => (this.loaded = false) });
  }

  /** GET /projects/:id : `undefined` si le projet n'existe pas (ou si l'id est invalide). */
  getProjectById(id: number): Observable<Project | undefined> {
    if (!Number.isInteger(id)) return of(undefined);
    return this.http.get<Project>(`${this.url}/${id}`).pipe(catchError(() => of(undefined)));
  }

  /** POST /projects */
  addProject(project: NewProject): Observable<Project> {
    const body: Project = { ...project, tasks: project.tasks ?? [], id: this.nextId() };
    return this.http.post<Project>(this.url, body).pipe(
      tap(created => this.projects.update(list => [...list, created])),
    );
  }

  /** PATCH /projects/:id */
  updateProject(id: number, changes: Partial<Project>): Observable<Project> {
    return this.http.patch<Project>(`${this.url}/${id}`, changes).pipe(
      tap(updated =>
        this.projects.update(list => list.map(p => (p.id === id ? updated : p))),
      ),
    );
  }

  /** DELETE /projects/:id */
  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(
      tap(() => this.projects.update(list => list.filter(p => p.id !== id))),
    );
  }

  private nextId(): number {
    return this.projects().reduce((max, p) => Math.max(max, p.id), 0) + 1;
  }
}
