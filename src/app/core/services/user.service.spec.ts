import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../api.config';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads users only once with loadUsers()', () => {
    service.loadUsers();
    service.loadUsers();
    http
      .expectOne(`${API_URL}/users`)
      .flush([{ id: 1, name: 'A', email: 'a@a.tn', role: 'Designer', active: true }]);
    expect(service.users().length).toBe(1);
  });
});
