import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { provideProjectsService, provideSideBarToggleService } from '@app/core/services';
import { provideRouter } from '@angular/router';
import { Projects } from './projects';

describe('Projects', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideProjectsService(),
        provideSideBarToggleService(),
      ],
    }).compileComponents();
  });

  it('creates a project from the dialog and adds it to the list', async () => {
    const fixture = TestBed.createComponent(Projects);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/projects').flush([]);

    fixture.nativeElement.querySelector('.create-project-button').click();
    fixture.detectChanges();

    const dialog = await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(
      MatDialogHarness,
    );
    const [nameInput, descriptionInput, genreInput] = await dialog.getAllHarnesses(MatInputHarness);
    await nameInput.setValue('The Clockwork Garden');
    await descriptionInput.setValue('An abandoned mechanical city.');
    await genreInput.setValue('Fantasy');

    const createButton = await dialog.getHarness(
      MatButtonHarness.with({ text: 'Projekt erstellen' }),
    );
    await createButton.click();

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const createRequest = http.expectOne('/api/projects');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(createRequest.request.body).toEqual({
      name: 'The Clockwork Garden',
      description: 'An abandoned mechanical city.',
      genre: 'Fantasy',
    });
    createRequest.flush({
      id: 'project-id',
      name: 'The Clockwork Garden',
      description: 'An abandoned mechanical city.',
      genre: 'Fantasy',
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.project-grid mat-card-title')?.textContent?.trim(),
    ).toBe('The Clockwork Garden');
  });

  it('confirms project deletion and removes the project from the list', async () => {
    const fixture = TestBed.createComponent(Projects);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/projects').flush([
      {
        id: 'project-id',
        name: 'The Clockwork Garden',
        description: 'An abandoned mechanical city.',
        genre: 'Fantasy',
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
      },
    ]);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.delete-project-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    const dialog = await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(
      MatDialogHarness,
    );
    expect(await dialog.getText()).toContain('kann nicht rückgängig gemacht werden');
    await dialog
      .getHarness(MatButtonHarness.with({ text: 'Projekt löschen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const deleteRequest = http.expectOne('/api/projects/project-id');
    expect(deleteRequest.request.method).toBe('DELETE');
    expect(deleteRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    deleteRequest.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.project-grid')).toBeNull();
    expect(fixture.nativeElement.querySelector('mat-card h2')?.textContent?.trim()).toBe(
      'Noch keine Projekte',
    );
  });

  it('renders an icon-only link that opens the editor', () => {
    const fixture = TestBed.createComponent(Projects);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/projects').flush([
      {
        id: 'project-id',
        name: 'The Clockwork Garden',
        description: 'An abandoned mechanical city.',
        genre: 'Fantasy',
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
      },
    ]);
    fixture.detectChanges();

    const openButton = fixture.nativeElement.querySelector(
      '.open-project-button',
    ) as HTMLAnchorElement | null;
    expect(openButton?.getAttribute('href')).toBe('/app/write/project-id');
    expect(openButton?.getAttribute('aria-label')).toBe(
      'Projekt The Clockwork Garden öffnen',
    );
    expect(openButton?.querySelector('mat-icon')?.textContent?.trim()).toBe('open_in_new');
    expect(openButton?.textContent?.trim()).toBe('open_in_new');
  });
});
