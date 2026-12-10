import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TaskItem } from './task-item';

describe('TaskItem', () => {
  let fixture: ComponentFixture<TaskItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskItem],
      providers: [provideRouter([])],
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

  it('shows the edit link only when the project id is known', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('a')).toBeNull();

    fixture.componentRef.setInput('projectId', 7);
    await fixture.whenStable();
    expect(el.querySelector('a')!.getAttribute('href')).toBe('/projects/7/tasks/1/edit');
  });

  it('emits the next status', () => {
    let emitted: string | undefined;
    fixture.componentInstance.taskStatusChange.subscribe(s => (emitted = s));
    fixture.componentInstance.changeStatus();
    expect(emitted).toBe('En cours');
  });
});
