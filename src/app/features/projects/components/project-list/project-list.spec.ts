import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormDialogService } from '../../../../core/services/form-dialog.service';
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

  it('opens the « Nouveau projet » form as a pop-up instead of navigating', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(Array.from(el.querySelectorAll('a')).some(a => a.textContent?.includes('Nouveau projet'))).toBe(false);

    const button = Array.from(el.querySelectorAll('button')).find(b => b.textContent?.includes('Nouveau projet'))!;
    button.click();
    expect(TestBed.inject(FormDialogService).current()).toEqual({ kind: 'project', project: null });
  });

  it('initialises the search term from the q query param', async () => {
    fixture.componentRef.setInput('q', 'site');
    await fixture.whenStable();
    expect(fixture.componentInstance.searchTerm()).toBe('site');
  });
});
