import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(FavoritesService);
  });

  it('toggles a favorite and updates the count', () => {
    expect(service.count()).toBe(0);
    service.toggle(1);
    expect(service.isFavorite(1)).toBe(true);
    expect(service.count()).toBe(1);
    service.toggle(1);
    expect(service.isFavorite(1)).toBe(false);
    expect(service.count()).toBe(0);
  });
});
