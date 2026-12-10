import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskItem } from './task-item';

describe('TaskItem', () => {
  let fixture: ComponentFixture<TaskItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TaskItem] }).compileComponents();
    fixture = TestBed.createComponent(TaskItem);
    fixture.componentRef.setInput('task', {
      id: 1, title: 'Tâche', priority: 'Haute', status: 'En attente',
    });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('emits the next status', () => {
    let emitted: string | undefined;
    fixture.componentInstance.taskStatusChange.subscribe(s => (emitted = s));
    fixture.componentInstance.changeStatus();
    expect(emitted).toBe('En cours');
  });
});
