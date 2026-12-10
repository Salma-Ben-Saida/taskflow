import { Injectable, computed, signal } from '@angular/core';

const STORAGE_KEY = 'taskflow.favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly ids = signal<ReadonlySet<number>>(new Set(this.read()));

  /** Nombre de projets favoris (affiché dans l'en-tête). */
  readonly count = computed(() => this.ids().size);

  isFavorite(projectId: number): boolean {
    return this.ids().has(projectId);
  }

  toggle(projectId: number): void {
    this.ids.update(current => {
      const next = new Set(current);
      if (!next.delete(projectId)) next.add(projectId);
      return next;
    });
    this.write();
  }

  private read(): number[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  }

  private write(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.ids()]));
    } catch {
      /* stockage indisponible : les favoris restent en mémoire */
    }
  }
}
