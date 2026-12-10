import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
import { TaskItem } from './task-item';

describe('TaskItem', () => {
  let fixture: ComponentFixture<TaskItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskItem],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskItem);
    fixture.componentRef.setInput('task', {
      id: 1, title: 'Tâche', priority: 'Haute', status: 'En attente',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows « Modifier » only when the project id is known, and opens the task pop-up', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const editButton = () =>
      Array.from(el.querySelectorAll('button')).find(b => b.textContent?.includes('Modifier'));
    expect(editButton()).toBeUndefined();

    fixture.componentRef.setInput('projectId', 7);
    await fixture.whenStable();
    editButton()!.click();

    const current = TestBed.inject(FormDialogService).current();
    expect(current).toMatchObject({ kind: 'task', projectId: 7 });
    expect(el.querySelector('a')).toBeNull(); // plus de navigation vers /projects/7/tasks/1/edit
  });

  it('emits the next status', () => {
    let emitted: string | undefined;
    fixture.componentInstance.taskStatusChange.subscribe(s => (emitted = s));
    fixture.componentInstance.changeStatus();
    expect(emitted).toBe('En cours');
  });
});
