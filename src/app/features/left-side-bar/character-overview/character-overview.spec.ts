import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { provideCharactersService } from '@app/core/services';
import { APP_ENVIRONMENT } from '@environments';
import type { AppEnvironment } from '@environments';
import { CharacterOverview } from './character-overview';

@Component({
  selector: 'app-project-route-stub',
  template: '',
})
class ProjectRouteStub {}

@Component({
  imports: [CharacterOverview, RouterOutlet],
  template: '<app-character-overview></app-character-overview><router-outlet></router-outlet>',
})
class CharacterOverviewTestHost {}

describe('CharacterOverview', () => {
  const testEnvironment: AppEnvironment = { apiBaseUrl: '' };
  let fixture: ComponentFixture<CharacterOverviewTestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CharacterOverviewTestHost],
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'app/write/:projectId', component: ProjectRouteStub }]),
        { provide: APP_ENVIRONMENT, useValue: testEnvironment },
        provideCharactersService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CharacterOverviewTestHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('prompts the user to open a project when no project is active', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'Öffne ein Projekt, um dessen Charaktere anzuzeigen.',
    );
  });

  it('loads characters and supports creating and deleting them', async () => {
    await TestBed.inject(Router).navigateByUrl('/app/write/project-id');
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    const listRequest = http.expectOne('/api/projects/project-id/characters');
    expect(listRequest.request.method).toBe('GET');
    listRequest.flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Noch keine Charaktere angelegt.');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    await loader
      .getHarness(MatButtonHarness.with({ selector: 'button[aria-label="Charakter anlegen"]' }))
      .then((button) => button.click());

    const pageLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const createDialog = await pageLoader.getHarness(MatDialogHarness);
    const [firstNameInput, lastNameInput, nicknameInput, roleInput] =
      await createDialog.getAllHarnesses(MatInputHarness);
    await firstNameInput.setValue('Evelyn');
    await lastNameInput.setValue('Voss');
    await nicknameInput.setValue('Clockwork');
    await roleInput.setValue('Inventorin');
    await createDialog
      .getHarness(MatButtonHarness.with({ text: 'Charakter anlegen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const createRequest = http.expectOne('/api/projects/project-id/characters');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    expect(createRequest.request.body).toEqual({
      firstName: 'Evelyn',
      lastName: 'Voss',
      nickname: 'Clockwork',
      age: null,
      gender: null,
      appearance: null,
      role: 'Inventorin',
      summary: null,
      motivation: null,
      goals: null,
      dreams: null,
      biography: null,
      customFields: { fields: [] },
    });

    const character = {
      id: 'character-id',
      projectId: 'project-id',
      firstName: 'Evelyn',
      lastName: 'Voss',
      nickname: 'Clockwork',
      age: null,
      gender: null,
      appearance: null,
      role: 'Inventorin',
      summary: null,
      motivation: null,
      goals: null,
      dreams: null,
      biography: null,
      customFields: { fields: [] },
      createdAt: '2026-01-01T10:00:00Z',
      lastEditedAt: '2026-01-01T10:00:00Z',
    };
    createRequest.flush(character);

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Evelyn Voss');
    expect(fixture.nativeElement.textContent).not.toContain('Clockwork');
    expect(fixture.nativeElement.textContent).not.toContain('Inventorin');
    expect(fixture.nativeElement.querySelector('a.character-name').getAttribute('href')).toBe(
      '/app/character/project-id/character-id',
    );
    expect(
      fixture.nativeElement.querySelector('a.character-name mat-icon').textContent.trim(),
    ).toBe('person');

    const deleteButton: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Charakter Evelyn Voss löschen"]',
    );
    deleteButton.click();

    const deleteDialog = await pageLoader.getHarness(MatDialogHarness);
    expect(await deleteDialog.getText()).toContain('Evelyn Voss');
    await deleteDialog
      .getHarness(MatButtonHarness.with({ text: 'Charakter löschen' }))
      .then((button) => button.click());

    http.expectOne('/api/auth/antiforgery').flush({ requestToken: 'request-token' });
    const deleteRequest = http.expectOne('/api/projects/project-id/characters/character-id');
    expect(deleteRequest.request.method).toBe('DELETE');
    expect(deleteRequest.request.headers.get('X-CSRF-TOKEN')).toBe('request-token');
    deleteRequest.flush(null, { status: 204, statusText: 'No Content' });

    await fixture.whenStable();
    await fixture.whenRenderingDone();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Noch keine Charaktere angelegt.');
  });
});
