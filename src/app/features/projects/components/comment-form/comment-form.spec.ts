import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentForm, CommentFormValue } from './comment-form';

describe('CommentForm', () => {
  let fixture: ComponentFixture<CommentForm>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;
  const submit = () => el().querySelector<HTMLButtonElement>('button[type=submit]')!;

  function type(selector: string, value: string): void {
    const input = el().querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentForm],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CommentForm);
    await fixture.whenStable();
  });

  it('disables the button while the form is invalid', () => {
    expect(submit().disabled).toBe(true);
    expect(submit().textContent).toContain('Ajouter commentaire');
  });

  it('shows errors through ShowErrorDirective once a field is touched', async () => {
    type('#cf-content', 'court');
    await fixture.whenStable();
    expect(el().querySelector('.field-error')?.textContent).toContain('Minimum 10 caractères');
  });

  it('disables the button while the async email validation is pending, then emits and resets', async () => {
    vi.useFakeTimers();
    let emitted: CommentFormValue | undefined;
    fixture.componentInstance.commentAdded.subscribe(v => (emitted = v));

    type('#cf-author', 'Amira');
    type('#cf-email', 'amira@taskflow.tn');
    type('#cf-content', 'Un commentaire assez long');
    fixture.detectChanges();

    await vi.advanceTimersByTimeAsync(300); // debounce du validateur asynchrone
    const req = http.expectOne(r => r.url.endsWith('/users'));
    expect(req.request.params.get('q')).toBe('amira@taskflow.tn');
    fixture.detectChanges();
    expect(submit().disabled).toBe(true); // validation en cours

    req.flush([{ id: 1, name: 'Amira', email: 'amira@taskflow.tn', role: 'Développeur', active: true }]);
    fixture.detectChanges();
    expect(submit().disabled).toBe(false);

    submit().click();
    fixture.detectChanges();
    expect(emitted).toEqual({ author: 'Amira', email: 'amira@taskflow.tn', content: 'Un commentaire assez long' });
    expect(el().querySelector<HTMLInputElement>('#cf-author')!.value).toBe('');
    vi.useRealTimers();
  });

  it('rejects an e-mail that belongs to nobody', async () => {
    vi.useFakeTimers();
    type('#cf-email', 'inconnu@example.com');
    await vi.advanceTimersByTimeAsync(300);
    http.expectOne(r => r.url.endsWith('/users')).flush([]);
    fixture.detectChanges();
    expect(el().querySelector('.field-error')?.textContent).toContain('Aucun utilisateur');
    vi.useRealTimers();
  });
});
