import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { adminGuard } from './admin.guard';
import { HasUnsavedChanges, unsavedChangesGuard } from './unsaved-changes.guard';

describe('guards', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  describe('adminGuard', () => {
    const run = () =>
      TestBed.runInInjectionContext(() =>
        adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
      );

    it('lets administrators through', () => {
      TestBed.inject(AuthService).isAdmin.set(true);
      expect(run()).toBe(true);
    });

    it('redirects other users to /projects', () => {
      const result = run() as UrlTree;
      expect(TestBed.inject(Router).serializeUrl(result)).toBe('/projects');
    });
  });

  describe('unsavedChangesGuard', () => {
    const run = (dirty: boolean) =>
      TestBed.runInInjectionContext(() =>
        unsavedChangesGuard(
          { hasUnsavedChanges: () => dirty } as HasUnsavedChanges,
          {} as ActivatedRouteSnapshot, {} as RouterStateSnapshot, {} as RouterStateSnapshot,
        ),
      );

    afterEach(() => vi.restoreAllMocks());

    it('does not ask for confirmation when nothing changed', () => {
      const confirmSpy = vi.spyOn(globalThis, 'confirm');
      expect(run(false)).toBe(true);
      expect(confirmSpy).not.toHaveBeenCalled();
    });

    it('follows the user answer when the form is dirty', () => {
      const confirmSpy = vi.spyOn(globalThis, 'confirm');
      confirmSpy.mockReturnValueOnce(false);
      expect(run(true)).toBe(false);
      confirmSpy.mockReturnValueOnce(true);
      expect(run(true)).toBe(true);
    });
  });
});
