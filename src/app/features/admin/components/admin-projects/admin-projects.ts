import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
import { ProjectService } from '../../../../core/services/project.service';
import { Project } from '../../../projects/models/project.model';

@Component({
  selector: 'app-admin-projects',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './admin-projects.html',
})
export class AdminProjects {
  private readonly projectService = inject(ProjectService);
  private readonly dialog = inject(FormDialogService);

  protected readonly projects = this.projectService.projects;

  constructor() {
    this.projectService.loadProjects();
  }

  protected edit(project: Project): void {
    this.dialog.openProject(project);
  }
}
