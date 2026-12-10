import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';
import { PROJECTS } from '../../features/projects/data/projects.data';


@Injectable({ providedIn: 'root' })
export class ProjectService {

  // Identifiant unique de cette instance
  readonly instanceId = Math.random().toString(36).substring(2, 9);

  constructor() {
    console.log('ProjectService créé. ID =', this.instanceId);
  }

  getProjects(): Observable<Project[]> {
    return of(PROJECTS);
  }
}
