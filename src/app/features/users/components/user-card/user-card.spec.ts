import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserCard } from './user-card';

describe('UserCard', () => {
  let fixture: ComponentFixture<UserCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserCard],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(UserCard);
    fixture.componentRef.setInput('user', {
      id: 1, name: 'amira ben salah', email: 'AMIRA@taskflow.tn', role: 'Développeur', active: true,
    });
    await fixture.whenStable();
  });

  it('should create and render the initials', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('AB');
  });

  it('links the user name to /users/:id', () => {
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;
    expect(link.getAttribute('href')).toBe('/users/1');
  });
});
