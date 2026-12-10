import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard {
  private readonly projectService = inject(ProjectService);
  private readonly userService = inject(UserService);

  protected readonly projectCount = computed(() => this.projectService.projects().length);
  protected readonly taskCount = computed(() =>
    this.projectService.projects().reduce((sum, p) => sum + p.tasks.length, 0),
  );
  protected readonly userCount = computed(() => this.userService.users().length);

  constructor() {
    this.projectService.loadProjects();
    this.userService.loadUsers();
  }
}
