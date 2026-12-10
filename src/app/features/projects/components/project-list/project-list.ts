import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Project } from '../../models/project.model';
import { TaskStatusChange } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-project-list',
  imports: [FormsModule, ProjectCard],
  templateUrl: './project-list.html',
})
export class ProjectList {
  private projectService = inject(ProjectService);

  projects = signal<Project[]>([]);
  searchTerm = signal('');

  filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.projects().filter(p => p.name.toLowerCase().includes(term));
  });

  constructor() {
  console.log(
    'ProjectList utilise ProjectService ID =',
    this.projectService.instanceId
  );

  this.projectService.getProjects().subscribe(projects => {
    this.projects.set(projects);
  });
}

  onProjectSelected(project: Project): void {
    console.log(project);
  }

  // NEW: immutable update
  onTaskStatusChange({ projectId, taskId, status }: TaskStatusChange): void {
    this.projects.update(projects =>
      projects.map(project =>
        project.id !== projectId
          ? project
          : {
              ...project,
              tasks: project.tasks.map(task =>
                task.id !== taskId ? task : { ...task, status }
              ),
            }
      )
    );
  }
}