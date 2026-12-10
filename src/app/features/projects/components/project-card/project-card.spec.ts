import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectCard } from './project-card';
import { Project } from '../../models/project.model';

const PROJECT: Project = {
  id: 1,
  name: 'Refonte',
  description: 'Description du projet',
  status: 'En cours',
  tasks: [],
  startDate: '2026-10-01',
  budget: 1000,
};

describe('ProjectCard', () => {
  let fixture: ComponentFixture<ProjectCard>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProjectCard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', PROJECT);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('toggles the favorite star', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const star = el.querySelector<HTMLButtonElement>('button[aria-pressed]')!;
    expect(star.textContent).toContain('☆');
    star.click();
    await fixture.whenStable();
    expect(star.textContent).toContain('★');
  });
});
