import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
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
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCard);
    fixture.componentRef.setInput('project', PROJECT);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('links to the project detail page', () => {
    const hrefs = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('a')).map(a =>
      a.getAttribute('href'),
    );
    expect(hrefs).toContain('/projects/1');
  });

  it('opens the project and task forms as pop-ups instead of navigating', () => {
    const dialog = TestBed.inject(FormDialogService);
    const el = fixture.nativeElement as HTMLElement;
    const hrefs = Array.from(el.querySelectorAll('a')).map(a => a.getAttribute('href'));
    expect(hrefs.some(h => h?.includes('edit') || h?.includes('new'))).toBe(false);

    const button = (label: string) =>
      Array.from(el.querySelectorAll('button')).find(b => b.textContent?.includes(label))!;

    button('Modifier').click();
    expect(dialog.current()).toEqual({ kind: 'project', project: PROJECT });

    button('Ajouter une tâche').click();
    expect(dialog.current()).toEqual({ kind: 'task', projectId: 1, task: null });
  });

  it('is collapsed by default and expands its tasks when the summary is clicked', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const tasks = el.querySelector<HTMLElement>('#tasks-1')!;
    const chevron = el.querySelector<HTMLButtonElement>('button[aria-expanded]')!;

    expect(tasks.hasAttribute('inert')).toBe(true);
    expect(chevron.getAttribute('aria-expanded')).toBe('false');

    el.querySelector<HTMLElement>('h2')!.click(); // clic dans la zone résumé
    await fixture.whenStable();
    expect(tasks.hasAttribute('inert')).toBe(false);
    expect(chevron.getAttribute('aria-expanded')).toBe('true');

    chevron.click(); // le chevron ne doit basculer qu'une seule fois
    await fixture.whenStable();
    expect(chevron.getAttribute('aria-expanded')).toBe('false');
  });

  it('does not toggle when the favorite star is clicked', async () => {
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('button[aria-pressed]')!.click();
    await fixture.whenStable();
    expect(el.querySelector('button[aria-expanded]')!.getAttribute('aria-expanded')).toBe('false');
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
