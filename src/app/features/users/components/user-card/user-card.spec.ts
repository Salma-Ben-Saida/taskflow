import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserCard } from './user-card';

describe('UserCard', () => {
  let fixture: ComponentFixture<UserCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UserCard] }).compileComponents();
    fixture = TestBed.createComponent(UserCard);
    fixture.componentRef.setInput('user', {
      id: 1, name: 'amira ben salah', email: 'AMIRA@taskflow.tn', role: 'Développeur', active: true,
    });
    await fixture.whenStable();
  });

  it('should create and render the initials', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('AB');
  });
});
