import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';

@Component({
  selector: 'app-admin-projects',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './admin-projects.html',
})
export class AdminProjects {
  private readonly projectService = inject(ProjectService);

  protected readonly projects = this.projectService.projects;

  constructor() {
    this.projectService.loadProjects();
  }
}
