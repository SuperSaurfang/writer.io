import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProjectSearchService, SideBarToggleService } from '@app/core/services';
import type { ProjectSearchResult } from '@app/core/models';
import { SearchComponent } from './search.component';

@Component({
  standalone: true,
  template: '',
})
class SearchTestRoute {}

const search = vi.fn((_projectId: string, _query: string) =>
  of<readonly ProjectSearchResult[]>([]),
);
const setSideBarOpen = vi.fn();

describe('SearchComponent', () => {
  let fixture: ComponentFixture<SearchComponent>;

  beforeEach(async () => {
    search.mockReset();
    search.mockReturnValue(of<readonly ProjectSearchResult[]>([]));
    setSideBarOpen.mockReset();
    await TestBed.configureTestingModule({
      imports: [SearchComponent],
      providers: [
        provideRouter([
          { path: 'app/write/:projectId', component: SearchTestRoute },
          {
            path: 'app/write/:projectId/books/:bookId/chapters/:chapterId',
            component: SearchTestRoute,
          },
          { path: 'app/character/:projectId/:characterId', component: SearchTestRoute },
        ]),
        {
          provide: ProjectSearchService,
          useValue: { search },
        },
        {
          provide: SideBarToggleService,
          useValue: { setSideBarOpen },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('prompts for an open project and disables the search input otherwise', () => {
    expect(fixture.nativeElement.textContent).toContain('Öffne ein Projekt, um darin zu suchen.');
    expect((fixture.nativeElement.querySelector('input') as HTMLInputElement).disabled).toBe(true);
  });

  it('shows the minimum query length as a form-field hint for an open project', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('mat-hint')?.textContent).toContain(
      'Gib mindestens zwei Zeichen ein.',
    );
    expect(fixture.nativeElement.querySelector('.search-message')?.textContent).not.toContain(
      'Gib mindestens zwei Zeichen ein.',
    );
  });

  it('debounces the query and renders the no-results state', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '  arrival  ';
    input.dispatchEvent(new Event('input'));

    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    expect(search).toHaveBeenCalledOnce();
    expect(search).toHaveBeenCalledWith('project-id', 'arrival');
    expect(fixture.nativeElement.textContent).toContain('Keine Treffer gefunden.');
  });

  it('highlights a chapter result and links to the matching chapter', async () => {
    search.mockReturnValue(
      of([
        {
          type: 'chapter',
          id: 'chapter-id',
          title: 'The Arrival',
          bookId: 'book-id',
          bookTitle: 'The Clockwork Garden',
          context: 'Inhalt: A quiet arrival.',
        },
      ]),
    );

    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'arrival';
    input.dispatchEvent(new Event('input'));

    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    const resultLink = fixture.nativeElement.querySelector('a.search-result') as HTMLAnchorElement;
    expect(resultLink.getAttribute('href')).toBe(
      '/app/write/project-id/books/book-id/chapters/chapter-id?search=arrival',
    );
    expect(resultLink.querySelectorAll('mark').length).toBe(2);
    expect(resultLink.textContent).toContain('The Clockwork Garden');
  });

  it('navigates to a character without closing the left sidebar', async () => {
    search.mockReturnValue(
      of([
        {
          type: 'character',
          id: 'character-id',
          title: 'Aria',
          bookId: null,
          bookTitle: null,
          context: 'Character profile',
        },
      ]),
    );

    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'aria';
    input.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('a.search-result') as HTMLAnchorElement).click();
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/app/character/project-id/character-id');
    expect(setSideBarOpen).not.toHaveBeenCalled();
  });

  it('shows request errors and retries the current query on demand', async () => {
    search.mockReturnValue(throwError(() => new Error('network error')));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'arrival';
    input.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Die Suche ist fehlgeschlagen.');
    (
      fixture.nativeElement.querySelector(
        'button:not([aria-label="Suche leeren"])',
      ) as HTMLButtonElement
    ).click();

    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    expect(search).toHaveBeenCalledTimes(2);
    consoleError.mockRestore();
  });
});
