import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { provideBooksService, provideProjectsService } from '@app/core/services';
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
        provideRouter([{ path: 'app/write/:projectId', component: ProjectRouteStub }]),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideBooksService(),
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

  it('loads project data and creates a book from the context menu', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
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
    });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.book-tree-node .book-title')?.textContent?.trim()).toBe(
      'The Clockwork Garden',
    );
    const expandButton = fixture.nativeElement.querySelector(
      '.book-tree-node button[matTreeNodeToggle]',
    ) as HTMLButtonElement | null;
    expect(expandButton?.getAttribute('aria-label')).toBe(
      'Kapitel von The Clockwork Garden anzeigen',
    );
    const bookTreeNode = fixture.nativeElement.querySelector(
      'mat-nested-tree-node',
    ) as HTMLElement | null;
    const bookChildren = fixture.nativeElement.querySelector(
      '.book-tree-children',
    ) as HTMLElement | null;
    expect(bookChildren?.hidden).toBe(true);

    expandButton?.click();
    fixture.detectChanges();

    expect(bookChildren?.hidden).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('The first volume.');
    expect(fixture.nativeElement.textContent).toContain('Noch keine Kapitel angelegt.');
    expect(bookTreeNode?.getAttribute('aria-expanded')).toBe('true');
  });
});
