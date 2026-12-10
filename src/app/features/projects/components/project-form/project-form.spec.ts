import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectForm } from './project-form';

describe('ProjectForm', () => {
  let fixture: ComponentFixture<ProjectForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProjectForm] }).compileComponents();
    fixture = TestBed.createComponent(ProjectForm);
    await fixture.whenStable();
  });

  it('disables the submit button while the form is invalid', () => {
    const submit = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button[type=submit]')!;
    expect(submit.disabled).toBe(true);
    expect(submit.textContent).toContain('Ajouter le projet');
  });
});
