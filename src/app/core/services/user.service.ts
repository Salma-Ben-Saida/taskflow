import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap, throwError } from 'rxjs';
import { API_URL } from '../api.config';
import { httpErrorMessage } from '../utils/http-error';
import { User } from '../../features/users/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/users`;

  readonly instanceId = Math.random().toString(36).substring(2, 9);

  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private loaded = false;

  constructor() {
    console.log('UserService créé. ID =', this.instanceId);
  }

  getUsers(): Observable<User[]> {
    this.loading.set(true);
    this.error.set(null);
    return this.http.get<User[]>(this.url).pipe(
      tap(users => this.users.set(users)),
      catchError(err => {
        this.error.set(httpErrorMessage(err));
        return throwError(() => err);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  /** Charge les utilisateurs une seule fois, quel que soit le nombre de composants. */
  loadUsers(force = false): void {
    if (this.loaded && !force) return;
    this.loaded = true;
    this.getUsers().subscribe({ error: () => (this.loaded = false) });
  }

  getUserById(id: number): Observable<User | undefined> {
    return this.http.get<User>(`${this.url}/${id}`).pipe(
      catchError(() => of(undefined)),
    );
  }

  /** Vrai si un utilisateur possède cette adresse e-mail (recherche côté serveur). */
  emailExists(email: string): Observable<boolean> {
    const wanted = email.trim().toLowerCase();
    return this.http.get<User[]>(this.url, { params: { q: wanted } }).pipe(
      map(users => users.some(u => u.email.toLowerCase() === wanted)),
    );
  }
}
