import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import {
  provideBooksService,
  provideChaptersService,
  provideProjectsService,
} from '@app/core/services';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { LeftSideBar } from './left-side-bar';

@Component({
  selector: 'app-project-route-stub',
  template: '',
})
class ProjectRouteStub {}

@Component({
  imports: [LeftSideBar, RouterOutlet],
  template: '<app-left-side-bar></app-left-side-bar><router-outlet></router-outlet>',
})
class LeftSideBarTestHost {}

describe('LeftSideBar', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
  let fixture: ComponentFixture<LeftSideBarTestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeftSideBarTestHost],
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          {
            path: 'app/write/:projectId/books/:bookId/chapters/:chapterId',
            component: ProjectRouteStub,
          },
          { path: 'app/write/:projectId', component: ProjectRouteStub },
        ]),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideBooksService(),
        provideChaptersService(),
        provideProjectsService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LeftSideBarTestHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('shows a prompt when no project is open', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'Öffne ein Projekt, um dessen Übersicht anzuzeigen.',
    );
  });

  it('loads project data and creates, edits, and deletes a book from the tree', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const rememberProjectRequest = http.expectOne('/api/projects/project-id/last-opened');
    expect(rememberProjectRequest.request.method).toBe('PUT');
    rememberProjectRequest.flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne('/api/projects/project-id').flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: null,
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    http.expectOne('/api/projects/project-id/books').flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.project-header h2')?.textContent?.trim()).toBe(
      'The Clockwork Garden',
    );
    expect(fixture.nativeElement.textContent).toContain('Noch keine Charaktere angelegt.');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const menu = await loader.getHarness(MatMenuHarness.with({ triggerIconName: 'more_vert' }));
    await menu.open();
    await menu.clickItem({ text: /Buch anlegen/ });

    const pageLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const dialog = await pageLoader.getHarness(MatDialogHarness);
    const [titleInput, descriptionInput] = await dialog.getAllHarnesses(MatInputHarness);
    await titleInput.setValue('The Clockwork Garden');
    await descriptionInput.setValue('The first volume.');
    await dialog
      .getHarness(MatButtonHarness.with({ text: 'Buch erstellen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const createRequest = http.expectOne('/api/projects/project-id/books');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(createRequest.request.body).toEqual({
      title: 'The Clockwork Garden',
      description: 'The first volume.',
    });
    createRequest.flush({
      id: 'book-id',
      projectId: 'project-id',
      title: 'The Clockwork Garden',
      description: 'The first volume.',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
      chapters: [],
    });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('The Clockwork Garden');

    const bookMenu = await loader.getHarness(
      MatMenuHarness.with({ selector: '.book-tree-action-menu' }),
    );
    await bookMenu.open();
    await bookMenu.clickItem({ text: /Buch bearbeiten/ });

    const editDialog = await pageLoader.getHarness(MatDialogHarness);
    const [editTitleInput, editDescriptionInput] =
      await editDialog.getAllHarnesses(MatInputHarness);
    expect(await editTitleInput.getValue()).toBe('The Clockwork Garden');
    expect(await editDescriptionInput.getValue()).toBe('The first volume.');
    await editTitleInput.setValue('The Clockwork Garden - Revised');
    await editDialog
      .getHarness(MatButtonHarness.with({ text: 'Änderungen speichern' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const updateRequest = http.expectOne('/api/projects/project-id/books/book-id');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(updateRequest.request.body).toEqual({
      title: 'The Clockwork Garden - Revised',
      description: 'The first volume.',
    });
    updateRequest.flush({
      id: 'book-id',
      projectId: 'project-id',
      title: 'The Clockwork Garden - Revised',
      description: 'The first volume.',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
      chapters: [],
    });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('The Clockwork Garden - Revised');

    await loader
      .getHarness(MatMenuHarness.with({ selector: '.book-tree-action-menu' }))
      .then(async (menu) => {
        await menu.open();
        await menu.clickItem({ text: /Buch löschen/ });
      });

    const deleteDialog = await pageLoader.getHarness(MatDialogHarness);
    expect(await deleteDialog.getText()).toContain('The Clockwork Garden - Revised');
    await deleteDialog
      .getHarness(MatButtonHarness.with({ text: 'Buch löschen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const deleteRequest = http.expectOne('/api/projects/project-id/books/book-id');
    expect(deleteRequest.request.method).toBe('DELETE');
    expect(deleteRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    deleteRequest.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('The Clockwork Garden - Revised');
    expect(fixture.nativeElement.textContent).toContain('Noch keine Bücher angelegt.');
  });

  it('creates a chapter and opens its editor route', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    http.expectOne('/api/projects/project-id/last-opened').flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    http.expectOne('/api/projects/project-id').flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: null,
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    http.expectOne('/api/projects/project-id/books').flush([
      {
        id: 'book-id',
        projectId: 'project-id',
        title: 'The Clockwork Garden',
        description: null,
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
        chapters: [],
      },
    ]);
    fixture.detectChanges();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const bookMenu = await loader.getHarness(
      MatMenuHarness.with({ selector: '.book-tree-action-menu' }),
    );
    await bookMenu.open();
    await bookMenu.clickItem({ text: /Kapitel anlegen/ });

    const pageLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const dialog = await pageLoader.getHarness(MatDialogHarness);
    const titleInput = await dialog.getHarness(MatInputHarness);
    await titleInput.setValue('The Arrival');
    await dialog
      .getHarness(MatButtonHarness.with({ text: 'Kapitel anlegen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const createRequest = http.expectOne('/api/projects/project-id/books/book-id/chapters');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual({
      title: 'The Arrival',
      markdownContent: '',
    });
    createRequest.flush({
      id: 'chapter-id',
      bookId: 'book-id',
      title: 'The Arrival',
      markdownContent: '',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('The Arrival');
    let bookToggle = fixture.nativeElement.querySelector(
      'button[aria-label^="Kapitel von"]',
    ) as HTMLButtonElement;
    expect(bookToggle.getAttribute('aria-label')).toBe(
      'Kapitel von The Clockwork Garden ausblenden',
    );
    bookToggle.click();
    fixture.detectChanges();
    await fixture.whenRenderingDone();
    bookToggle = fixture.nativeElement.querySelector(
      'button[aria-label^="Kapitel von"]',
    ) as HTMLButtonElement;
    expect(bookToggle.getAttribute('aria-label')).toBe(
      'Kapitel von The Clockwork Garden anzeigen',
    );
    expect(fixture.nativeElement.textContent).not.toContain('The Arrival');
    bookToggle.click();
    fixture.detectChanges();
    await fixture.whenRenderingDone();
    bookToggle = fixture.nativeElement.querySelector(
      'button[aria-label^="Kapitel von"]',
    ) as HTMLButtonElement;
    expect(bookToggle.getAttribute('aria-label')).toBe(
      'Kapitel von The Clockwork Garden ausblenden',
    );
    expect(fixture.nativeElement.textContent).toContain('The Arrival');

    const chapterLink = fixture.nativeElement.querySelector(
      '.chapter-tree-link',
    ) as HTMLButtonElement;
    const contextMenuEvent = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
    });
    expect(chapterLink.dispatchEvent(contextMenuEvent)).toBe(false);

    const chapterMenu = await pageLoader.getHarness(
      MatMenuHarness.with({ selector: '.chapter-tree-context-trigger' }),
    );
    const menuItemTexts = await Promise.all(
      (await chapterMenu.getItems()).map((item) => item.getText()),
    );
    expect(menuItemTexts.join(' ')).toContain('Titel ändern');
    expect(menuItemTexts.join(' ')).toContain('Kapitel löschen');
    await chapterMenu.clickItem({ text: /Titel ändern/ });

    const editChapterDialog = await pageLoader.getHarness(MatDialogHarness);
    const chapterTitleInput = await editChapterDialog.getHarness(MatInputHarness);
    expect(await chapterTitleInput.getValue()).toBe('The Arrival');
    await chapterTitleInput.setValue('The Arrival - Revised');
    await editChapterDialog
      .getHarness(MatButtonHarness.with({ text: 'Änderungen speichern' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const renameRequest = http.expectOne(
      '/api/projects/project-id/books/book-id/chapters/chapter-id/title',
    );
    expect(renameRequest.request.method).toBe('PATCH');
    expect(renameRequest.request.body).toEqual({ title: 'The Arrival - Revised' });
    renameRequest.flush({
      id: 'chapter-id',
      bookId: 'book-id',
      title: 'The Arrival - Revised',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-02T10:00:00Z',
    });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('The Arrival - Revised');

    await chapterMenu.open();
    await chapterMenu.clickItem({ text: /Kapitel löschen/ });
    const deleteChapterDialog = await pageLoader.getHarness(MatDialogHarness);
    expect(await deleteChapterDialog.getText()).toContain('The Arrival - Revised');
    await deleteChapterDialog
      .getHarness(MatButtonHarness.with({ text: 'Kapitel löschen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const deleteChapterRequest = http.expectOne(
      '/api/projects/project-id/books/book-id/chapters/chapter-id',
    );
    expect(deleteChapterRequest.request.method).toBe('DELETE');
    deleteChapterRequest.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('The Arrival - Revised');
    expect(TestBed.inject(Router).url).toBe(
      '/app/write/project-id',
    );
  });

  it('only allows chapter drags within the same book', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    http.expectOne('/api/projects/project-id/last-opened').flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    http.expectOne('/api/projects/project-id').flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: null,
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });
    http.expectOne('/api/projects/project-id/books').flush([
      {
        id: 'book-one',
        projectId: 'project-id',
        title: 'Book One',
        description: null,
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
        chapters: [
          {
            id: 'chapter-one-a',
            bookId: 'book-one',
            title: 'Chapter One A',
            createdAt: '2026-01-01T10:00:00Z',
            lastEditedAt: '2026-01-01T10:00:00Z',
          },
          {
            id: 'chapter-one-b',
            bookId: 'book-one',
            title: 'Chapter One B',
            createdAt: '2026-01-01T10:00:00Z',
            lastEditedAt: '2026-01-01T10:00:00Z',
          },
        ],
      },
      {
        id: 'book-two',
        projectId: 'project-id',
        title: 'Book Two',
        description: null,
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
        chapters: [
          {
            id: 'chapter-two-a',
            bookId: 'book-two',
            title: 'Chapter Two A',
            createdAt: '2026-01-01T10:00:00Z',
            lastEditedAt: '2026-01-01T10:00:00Z',
          },
          {
            id: 'chapter-two-b',
            bookId: 'book-two',
            title: 'Chapter Two B',
            createdAt: '2026-01-01T10:00:00Z',
            lastEditedAt: '2026-01-01T10:00:00Z',
          },
        ],
      },
    ]);
    fixture.detectChanges();

    const bookToggles = fixture.nativeElement.querySelectorAll(
      'button[aria-label^="Kapitel von"]',
    ) as NodeListOf<HTMLButtonElement>;
    bookToggles.forEach((toggle) => toggle.click());
    fixture.detectChanges();
    await fixture.whenRenderingDone();

    const dropList = fixture.debugElement
      .query(By.directive(CdkDropList))
      .injector.get(CdkDropList);
    const chapterDrags = fixture.debugElement
      .queryAll(By.directive(CdkDrag))
      .map((debugElement) => debugElement.injector.get(CdkDrag));
    vi.spyOn(dropList, 'getSortedItems').mockReturnValue(chapterDrags);

    expect(dropList.sortPredicate(1, chapterDrags[0], dropList)).toBe(true);
    expect(dropList.sortPredicate(2, chapterDrags[0], dropList)).toBe(false);
    expect(dropList.sortPredicate(1, chapterDrags[2], dropList)).toBe(false);
    expect(dropList.sortPredicate(3, chapterDrags[2], dropList)).toBe(true);

    dropList.dropped.emit({
      previousIndex: 0,
      currentIndex: 1,
      item: chapterDrags[0],
      container: dropList,
      previousContainer: dropList,
      isPointerOverContainer: true,
      distance: { x: 0, y: 0 },
      dropPoint: { x: 0, y: 0 },
      event: new MouseEvent('mouseup'),
    });

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const reorderRequest = http.expectOne('/api/projects/project-id/books/book-one/chapters/order');
    expect(reorderRequest.request.method).toBe('PUT');
    expect(reorderRequest.request.body).toEqual({
      chapterIds: ['chapter-one-b', 'chapter-one-a'],
    });
    reorderRequest.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    const chapterTitles = Array.from(
      fixture.nativeElement.querySelectorAll('.chapter-tree-link'),
      (link: HTMLButtonElement) => link.textContent?.replace('description', '').trim(),
    );
    expect(chapterTitles.slice(0, 2)).toEqual(['Chapter One B', 'Chapter One A']);
  });
});
