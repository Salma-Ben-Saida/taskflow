import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { ProjectService } from '../../../../core/services/project.service';
import { UserCard } from '../user-card/user-card';
import { UserRole } from '../../models/user.model';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

type ActiveFilter = 'all' | 'active' | 'inactive';

@Component({
  imports: [FormsModule, UserCard, EmptyState],
  selector: 'app-user-list',
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
})
export class UserList {
  private userService = inject(UserService);
  private projectService = inject(ProjectService);

  users = this.userService.users;
  loading = this.userService.loading;
  error = this.userService.error;

  readonly roles: UserRole[] = ['Développeur', 'Designer', 'Chef de projet', 'Testeur'];

  searchTerm = signal('');
  roleFilter = signal<UserRole | 'all'>('all');
  activeFilter = signal<ActiveFilter>('all');

  filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();
    const active = this.activeFilter();
    return this.users().filter(
      u =>
        (u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)) &&
        (role === 'all' || u.role === role) &&
        (active === 'all' || (active === 'active') === u.active),
    );
  });

  activeCount = computed(() => this.users().filter(u => u.active).length);

  /** Charge de travail par utilisateur, dérivée de l'état partagé des projets. */
  workload = computed(() => {
    const map = new Map<number, { total: number; done: number }>();
    for (const task of this.projectService.projects().flatMap(p => p.tasks)) {
      if (task.assigneeId === undefined) continue;
      const entry = map.get(task.assigneeId) ?? { total: 0, done: 0 };
      entry.total++;
      if (task.status === 'Terminé') entry.done++;
      map.set(task.assigneeId, entry);
    }
    return map;
  });

  constructor() {
    console.log(
      'UserList utilise ProjectService ID =',
      this.projectService.instanceId
    );

    this.userService.loadUsers();
    this.projectService.loadProjects();
  }

  retry(): void {
    this.userService.loadUsers(true);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.roleFilter.set('all');
    this.activeFilter.set('all');
  }
}
