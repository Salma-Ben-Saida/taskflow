import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProjectList } from './project-list';

describe('ProjectList', () => {
  let fixture: ComponentFixture<ProjectList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectList);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('points « Nouveau projet » to /projects/new', () => {
    const el = fixture.nativeElement as HTMLElement;
    const link = Array.from(el.querySelectorAll('a')).find(a => a.textContent?.includes('Nouveau projet'))!;
    expect(link.getAttribute('href')).toBe('/projects/new');
  });

  it('initialises the search term from the q query param', async () => {
    fixture.componentRef.setInput('q', 'site');
    await fixture.whenStable();
    expect(fixture.componentInstance.searchTerm()).toBe('site');
  });
});
