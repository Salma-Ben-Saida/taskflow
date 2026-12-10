import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskForm } from './task-form';

describe('TaskForm', () => {
  let fixture: ComponentFixture<TaskForm>;
  let component: TaskForm;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskForm],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('is invalid when empty and valid with a title and a due date', () => {
    const form = (component as any).form;
    expect(form.invalid).toBe(true);
    form.patchValue({ title: 'Développer', dueDate: '2999-01-01' });
    expect(form.valid).toBe(true);
  });

  it('rejects a title made only of spaces', () => {
    const form = (component as any).form;
    form.controls.title.setValue('     ');
    expect(form.controls.title.errors?.['blank']).toBe(true);
  });
});
