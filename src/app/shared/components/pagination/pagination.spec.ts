import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

describe('Pagination', () => {
  let fixture: ComponentFixture<Pagination>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Pagination] }).compileComponents();
    fixture = TestBed.createComponent(Pagination);
  });

  const setup = async (page: number, total: number, pageSize = 6) => {
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageSize', pageSize);
    fixture.componentRef.setInput('total', total);
    await fixture.whenStable();
  };

  it('computes the visible range and the page count', async () => {
    await setup(2, 14);
    expect(fixture.componentInstance.totalPages()).toBe(3);
    expect(fixture.componentInstance.from()).toBe(7);
    expect(fixture.componentInstance.to()).toBe(12);
  });

  it('inserts ellipses for many pages', async () => {
    await setup(5, 100);
    expect(fixture.componentInstance.pages()).toEqual([1, 0, 4, 5, 6, 0, 17]);
  });

  it('emits the requested page', async () => {
    await setup(1, 14);
    let emitted = 0;
    fixture.componentInstance.pageChange.subscribe(p => (emitted = p));
    const next = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'))
      .find(b => b.textContent?.includes('Suivant'))!;
    next.click();
    expect(emitted).toBe(2);
  });
});
