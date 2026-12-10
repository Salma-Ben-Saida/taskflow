import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
import { ProjectService } from '../../../../core/services/project.service';
import { Project } from '../../models/project.model';
import { FormDialog } from './form-dialog';

const PROJECT: Project = {
  id: 1, name: 'Refonte', description: 'Description du projet', status: 'En cours',
  tasks: [{ id: 1, title: 'Maquettes', priority: 'Haute', status: 'En attente', dueDate: '2099-01-01' }],
  startDate: '2026-10-01', budget: 1000,
};

describe('FormDialog', () => {
  let fixture: ComponentFixture<FormDialog>;
  let dialog: FormDialogService;
  let http: HttpTestingController;
  let el: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    console.log = () => {};
    await TestBed.configureTestingModule({
      imports: [FormDialog],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    dialog = TestBed.inject(FormDialogService);
    TestBed.inject(ProjectService).projects.set([PROJECT]);
    fixture = TestBed.createComponent(FormDialog);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.match(() => true));

  it('renders nothing while no dialog is open', () => {
    expect(el.querySelector('app-modal')).toBeNull();
  });

  it('opens the create-project form in a modal', async () => {
    dialog.openProject();
    await fixture.whenStable();
    expect(el.querySelector('app-modal app-project-form')).toBeTruthy();
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Nouveau projet');
  });

  it('opens the edit-project form prefilled', async () => {
    dialog.openProject(PROJECT);
    await fixture.whenStable();
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Modifier le projet');
    expect(el.querySelector<HTMLInputElement>('#pf-name')!.value).toBe('Refonte');
  });

  it('opens the task form in a modal', async () => {
    dialog.openTask(1);
    await fixture.whenStable();
    expect(el.querySelector('app-modal app-task-form')).toBeTruthy();
    expect(el.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Nouvelle tâche');
  });

  it('closes on Cancel (pristine form: no confirmation)', async () => {
    dialog.openProject();
    await fixture.whenStable();
    Array.from(el.querySelectorAll('button')).find(b => b.textContent?.includes('Annuler'))!.click();
    await fixture.whenStable();
    expect(dialog.current()).toBeNull();
    expect(el.querySelector('app-modal')).toBeNull();
  });

  it('keeps the modal open when the user refuses to discard unsaved changes', async () => {
    dialog.openProject();
    await fixture.whenStable();
    const name = el.querySelector<HTMLInputElement>('#pf-name')!;
    name.value = 'Nouveau';
    name.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    el.querySelector<HTMLButtonElement>('button[aria-label="Fermer"]')!.click();
    await fixture.whenStable();
    expect(confirmSpy).toHaveBeenCalled();
    expect(dialog.current()).not.toBeNull();
    confirmSpy.mockRestore();
  });

  it('saves an edited task, closes the modal and notifies listeners', async () => {
    const saved = vi.fn();
    dialog.saved.subscribe(saved);
    dialog.openTask(1, PROJECT.tasks[0]);
    await fixture.whenStable();

    el.querySelector<HTMLFormElement>('app-task-form form')!.dispatchEvent(new Event('submit'));
    const req = http.expectOne(r => r.method === 'PATCH' && r.url.endsWith('/projects/1'));
    req.flush(PROJECT);
    await fixture.whenStable();

    expect(dialog.current()).toBeNull();
    expect(saved).toHaveBeenCalledTimes(1);
  });
});
