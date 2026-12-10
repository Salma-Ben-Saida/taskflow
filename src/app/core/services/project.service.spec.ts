import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../api.config';
import { Project } from '../../features/projects/models/project.model';
import { ProjectService } from './project.service';

const project = (id: number): Project => ({
  id,
  name: `Projet ${id}`,
  description: 'Description du projet',
  status: 'En cours',
  tasks: [],
  startDate: '2026-10-01',
  budget: 1000,
});

describe('ProjectService', () => {
  let service: ProjectService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads projects into the signal and toggles loading', () => {
    service.getProjects().subscribe();
    expect(service.loading()).toBe(true);

    http.expectOne(`${API_URL}/projects`).flush([project(1), project(2)]);

    expect(service.loading()).toBe(false);
    expect(service.projects().length).toBe(2);
  });

  it('exposes an error message when loading fails', () => {
    service.getProjects().subscribe({ error: () => undefined });
    http.expectOne(`${API_URL}/projects`).error(new ProgressEvent('error'));
    expect(service.error()).toContain('npm run api');
  });

  it('adds a project with POST and updates the signal immutably', () => {
    service.projects.set([project(1)]);
    const before = service.projects();

    service.addProject({ ...project(0), tasks: [] }).subscribe();
    const req = http.expectOne(`${API_URL}/projects`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.id).toBe(2);
    req.flush({ ...project(2) });

    expect(service.projects().length).toBe(2);
    expect(service.projects()).not.toBe(before);
  });

  it('updates a project with PATCH', () => {
    service.projects.set([project(1)]);
    service.updateProject(1, { name: 'Nouveau nom' }).subscribe();
    const req = http.expectOne(`${API_URL}/projects/1`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...project(1), name: 'Nouveau nom' });
    expect(service.projects()[0].name).toBe('Nouveau nom');
  });

  it('deletes a project', () => {
    service.projects.set([project(1), project(2)]);
    service.deleteProject(1).subscribe();
    http.expectOne(`${API_URL}/projects/1`).flush(null);
    expect(service.projects().map(p => p.id)).toEqual([2]);
  });
});
